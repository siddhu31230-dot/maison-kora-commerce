import { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_SITE_CONTENT,
  buildStandaloneCartResponse,
  findStandaloneProductWithRelated,
  getReachableBackendUrl,
  hasStandaloneVariant,
  listStandaloneCategories,
  parseStandaloneCartCookie,
  queryStandaloneProducts,
  validateStandaloneCoupon,
} from "@/lib/standalone-catalog";

export const dynamic = "force-dynamic";

const CART_COOKIE_NAME = "nowear_standalone_cart";

function buildSessionId(req: NextRequest): string {
  return (
    req.headers.get("x-cart-session")?.trim() ||
    req.cookies.get("nowear_cart_session")?.value ||
    req.cookies.get("kora_cart_session")?.value ||
    "standalone-session"
  ).slice(0, 64);
}

function attachCartCookie(res: NextResponse, state: ReturnType<typeof parseStandaloneCartCookie>) {
  res.cookies.set(CART_COOKIE_NAME, encodeURIComponent(JSON.stringify(state)), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  return res;
}

async function handleStandalone(req: NextRequest, segments: string[]): Promise<NextResponse> {
  const method = req.method.toUpperCase();
  const route = `/${segments.join("/")}`;

  if (route === "/health" && method === "GET") {
    return NextResponse.json({
      status: "ok",
      service: "nowear-standalone-frontend",
      storageMode: "standalone-catalog",
      timestamp: new Date().toISOString(),
    });
  }

  // Auth session check on initial page load -> never emit red 401 console noise
  if (route === "/auth/session" && method === "GET") {
    return NextResponse.json({ user: null, addresses: [] });
  }

  if (route === "/catalog/categories" && method === "GET") {
    return NextResponse.json({ categories: listStandaloneCategories() });
  }

  if (route === "/catalog/content" && method === "GET") {
    return NextResponse.json({ content: DEFAULT_SITE_CONTENT });
  }

  if (route === "/catalog/products" && method === "GET") {
    const sp = req.nextUrl.searchParams;
    const minPriceRaw = sp.get("minPrice");
    const maxPriceRaw = sp.get("maxPrice");
    const pageRaw = sp.get("page");
    const limitRaw = sp.get("limit");
    const sortParam = sp.get("sort");
    const sort =
      sortParam === "price_asc" ||
      sortParam === "price_desc" ||
      sortParam === "bestseller" ||
      sortParam === "newest"
        ? sortParam
        : "newest";

    const data = queryStandaloneProducts({
      search: sp.get("search") || undefined,
      category: sp.get("category") || undefined,
      collection: sp.get("collection") || undefined,
      minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
      maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
      size: sp.get("size") || undefined,
      color: sp.get("color") || undefined,
      featured: sp.get("featured") === "true",
      newArrival: sp.get("newArrival") === "true",
      bestseller: sp.get("bestseller") === "true",
      sort,
      page: pageRaw ? Number(pageRaw) : 1,
      limit: limitRaw ? Number(limitRaw) : 12,
    });
    return NextResponse.json(data);
  }

  if (segments[0] === "catalog" && segments[1] === "products" && segments[2] && method === "GET") {
    const found = findStandaloneProductWithRelated(decodeURIComponent(segments[2]));
    if (!found) {
      return NextResponse.json(
        { error: { code: "PRODUCT_NOT_FOUND", message: "Product not found" } },
        { status: 404 }
      );
    }
    return NextResponse.json(found);
  }

  if (route === "/catalog/newsletter" && method === "POST") {
    const body = (await req.json().catch(() => ({}))) as { email?: string };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: { code: "INVALID_EMAIL", message: "Enter a valid email address" } },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        subscriber: { id: "sub_preview", email, createdAt: new Date().toISOString() },
        message: "Subscribed to Nowear dispatches.",
      },
      { status: 201 }
    );
  }

  // Stateless cookie-backed Shopping Bag
  if (segments[0] === "cart") {
    const sessionId = buildSessionId(req);
    const state = parseStandaloneCartCookie(req.cookies.get(CART_COOKIE_NAME)?.value, sessionId);

    if (route === "/cart" && method === "GET") {
      return NextResponse.json({ cart: buildStandaloneCartResponse(state) });
    }

    if (route === "/cart/items" && (method === "POST" || method === "PATCH")) {
      const body = (await req.json().catch(() => ({}))) as {
        variantId?: string;
        quantity?: number;
      };
      const variantId = typeof body.variantId === "string" ? body.variantId.trim() : "";
      const quantity = typeof body.quantity === "number" ? Math.trunc(body.quantity) : 1;

      if (!variantId || !hasStandaloneVariant(variantId)) {
        return NextResponse.json(
          { error: { code: "VARIANT_NOT_FOUND", message: "Selected variant is unavailable" } },
          { status: 404 }
        );
      }

      if (method === "POST") {
        const existing = state.items.find((i) => i.variantId === variantId);
        if (existing) {
          existing.quantity = Math.min(20, existing.quantity + Math.max(1, quantity));
        } else {
          state.items.push({ variantId, quantity: Math.min(20, Math.max(1, quantity)) });
        }
      } else {
        if (quantity <= 0) {
          state.items = state.items.filter((i) => i.variantId !== variantId);
        } else {
          const existing = state.items.find((i) => i.variantId === variantId);
          if (existing) {
            existing.quantity = Math.min(20, quantity);
          }
        }
      }

      const res = NextResponse.json({ cart: buildStandaloneCartResponse(state) });
      return attachCartCookie(res, state);
    }

    if (segments[1] === "items" && segments[2] && method === "DELETE") {
      const itemId = decodeURIComponent(segments[2]);
      state.items = state.items.filter((i) => `ci_${i.variantId}` !== itemId && i.variantId !== itemId);
      const res = NextResponse.json({ cart: buildStandaloneCartResponse(state) });
      return attachCartCookie(res, state);
    }

    if (route === "/cart/coupon" && method === "POST") {
      const body = (await req.json().catch(() => ({}))) as { code?: string | null };
      if (!body.code) {
        state.couponCode = null;
        const res = NextResponse.json({ cart: buildStandaloneCartResponse(state) });
        return attachCartCookie(res, state);
      }
      const currentCart = buildStandaloneCartResponse(state);
      const check = validateStandaloneCoupon(body.code, currentCart.summary.subtotalPaise);
      if (!check.ok) {
        return NextResponse.json(
          { error: { code: check.code, message: check.message } },
          { status: 400 }
        );
      }
      state.couponCode = check.normalizedCode;
      const res = NextResponse.json({ cart: buildStandaloneCartResponse(state) });
      return attachCartCookie(res, state);
    }
  }

  if (route === "/orders/track" && method === "GET") {
    const orderNumber = req.nextUrl.searchParams.get("orderNumber")?.trim() || "";
    const contact = req.nextUrl.searchParams.get("contact")?.trim() || "";
    if (!orderNumber || !contact) {
      return NextResponse.json(
        { error: { code: "MISSING_PARAMS", message: "Order number and email or phone are required." } },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        error: {
          code: "ORDER_NOT_FOUND",
          message:
            "Order lookup requires the live Nowear backend server or matching backend order record.",
        },
      },
      { status: 404 }
    );
  }

  if (route === "/auth/me" && method === "GET") {
    return NextResponse.json(
      {
        error: {
          code: "UNAUTHENTICATED",
          message: "Sign in to access your Nowear client account.",
        },
      },
      { status: 401 }
    );
  }

  return NextResponse.json(
    {
      error: {
        code: "BACKEND_REQUIRED",
        message:
          "Live authentication, Razorpay payment verification, and Qikink fulfilment require a connected Nowear backend server (BACKEND_INTERNAL_URL).",
      },
    },
    { status: 503 }
  );
}

async function handleRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
  const { path } = await context.params;
  const backendUrl = getReachableBackendUrl();

  if (!backendUrl) {
    return handleStandalone(req, path);
  }

  const targetUrl = `${backendUrl}/api/${path.join("/")}${req.nextUrl.search}`;
  const forwardHeaders = new Headers();
  const passThroughHeaders = [
    "authorization",
    "cookie",
    "content-type",
    "x-cart-session",
    "x-razorpay-signature",
  ];
  for (const key of passThroughHeaders) {
    const val = req.headers.get(key);
    if (val) forwardHeaders.set(key, val);
  }

  try {
    const hasBody = !["GET", "HEAD"].includes(req.method.toUpperCase());
    const rawBody = hasBody ? await req.arrayBuffer() : undefined;

    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers: forwardHeaders,
      body: rawBody,
      redirect: "manual",
      cache: "no-store",
    });

    const responseHeaders = new Headers();
    const contentType = upstream.headers.get("content-type");
    if (contentType) responseHeaders.set("content-type", contentType);

    const setCookies =
      typeof upstream.headers.getSetCookie === "function"
        ? upstream.headers.getSetCookie()
        : [];
    for (const c of setCookies) {
      responseHeaders.append("set-cookie", c);
    }

    const bodyBuffer = await upstream.arrayBuffer();
    return new NextResponse(bodyBuffer, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch {
    // Graceful fallback if configured backend is temporarily unreachable
    if (req.method.toUpperCase() === "GET" || path[0] === "cart") {
      return handleStandalone(req, path);
    }
    return NextResponse.json(
      {
        error: {
          code: "BACKEND_UNREACHABLE",
          message: "The Nowear backend server is temporarily unreachable. Please try again shortly.",
        },
      },
      { status: 503 }
    );
  }
}

export const GET = handleRequest;
export const POST = handleRequest;
export const PUT = handleRequest;
export const PATCH = handleRequest;
export const DELETE = handleRequest;
export const OPTIONS = handleRequest;
