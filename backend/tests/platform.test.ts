import crypto from "crypto";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { memoryStore } from "../src/db/store.js";
import { QikinkProvider } from "../src/providers/pod/QikinkProvider.js";
import { processOrderFulfilmentJob } from "../src/services/fulfilmentService.js";
import { computeDevGatewaySignature } from "../src/services/paymentService.js";

const app = createApp();

describe("NOWEAR POD E-Commerce Backend", () => {
  beforeEach(() => {
    memoryStore.resetWithSeed();
  });

  it("reports health and honest mock POD provider state", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.podProvider.name).toBe("mock_qikink");
    expect(res.body.podProvider.isSimulated).toBe(true);
  });

  it("supports customer registration, login, and enforces Admin RBAC", async () => {
    const reg = await request(app).post("/api/auth/register").send({
      name: "Vikram Rao",
      email: "vikram@example.in",
      phone: "9811122233",
      password: "Password@123",
    });
    expect(reg.status).toBe(201);
    expect(reg.body.user.role).toBe("CUSTOMER");
    expect(reg.body.accessToken).toBeTruthy();

    const adminAttempt = await request(app)
      .get("/api/admin/analytics")
      .set("Authorization", `Bearer ${reg.body.accessToken}`);
    expect(adminAttempt.status).toBe(403);

    const adminLogin = await request(app).post("/api/auth/login").send({
      email: "admin@nowear.in",
      password: "Admin@Nowear2026!",
    });
    expect(adminLogin.status).toBe(200);
    expect(adminLogin.body.user.role).toBe("ADMIN");

    const analytics = await request(app)
      .get("/api/admin/analytics")
      .set("Authorization", `Bearer ${adminLogin.body.accessToken}`);
    expect(analytics.status).toBe(200);
    expect(analytics.body.podProviderStatus.activeProvider).toBe("mock_qikink");
  });

  it("filters, sorts, and paginates products across all 12 catalog categories", async () => {
    const cats = await request(app).get("/api/catalog/categories");
    expect(cats.status).toBe(200);
    expect(cats.body.categories).toHaveLength(12);

    const footwearRes = await request(app)
      .get("/api/catalog/products")
      .query({ category: "footwear", size: "UK 9" });
    expect(footwearRes.status).toBe(200);
    expect(footwearRes.body.items.length).toBeGreaterThanOrEqual(2);

    const bagsRes = await request(app)
      .get("/api/catalog/products")
      .query({ category: "modern-bags" });
    expect(bagsRes.status).toBe(200);
    expect(bagsRes.body.items.length).toBeGreaterThanOrEqual(2);

    const westernRes = await request(app)
      .get("/api/catalog/products")
      .query({ category: "western-wear" });
    expect(westernRes.status).toBe(200);
    expect(westernRes.body.items.length).toBeGreaterThanOrEqual(3);

    const filtered = await request(app)
      .get("/api/catalog/products")
      .query({ category: "oversized-t-shirts", size: "M", sort: "price_asc" });
    expect(filtered.status).toBe(200);
    expect(filtered.body.items.length).toBeGreaterThanOrEqual(2);
    expect(filtered.body.items[0].basePricePaise).toBeLessThanOrEqual(
      filtered.body.items[1].basePricePaise
    );

    const detail = await request(app).get("/api/catalog/products/monolith-drop-shoulder-tee");
    expect(detail.status).toBe(200);
    expect(detail.body.product.variants.length).toBeGreaterThan(0);
    expect(detail.body.related.length).toBeGreaterThan(0);
  });

  it("runs cart, coupon, idempotent checkout, HMAC payment verification, POD fulfilment, tracking, returns, and refunds", async () => {
    const login = await request(app).post("/api/auth/login").send({
      email: "client@nowear.in",
      password: "Client@Nowear2026!",
    });
    const token = login.body.accessToken as string;

    const prodRes = await request(app).get("/api/catalog/products/monolith-drop-shoulder-tee");
    const variantId = prodRes.body.product.variants[0].id as string;

    const addCart = await request(app)
      .post("/api/cart/items")
      .set("Authorization", `Bearer ${token}`)
      .send({ variantId, quantity: 2 });
    expect(addCart.status).toBe(200);
    expect(addCart.body.cart.summary.itemCount).toBe(2);

    const couponRes = await request(app)
      .post("/api/cart/coupon")
      .set("Authorization", `Bearer ${token}`)
      .send({ code: "NOWEAR10" });
    expect(couponRes.status).toBe(200);
    expect(couponRes.body.cart.summary.discountPaise).toBeGreaterThan(0);

    const idempotencyKey = "idem-test-order-0001";
    const checkoutPayload = {
      idempotencyKey,
      paymentMethod: "RAZORPAY_UPI",
      shippingAddress: {
        fullName: "Riya Kapoor",
        phone: "9845012345",
        email: "client@nowear.in",
        line1: "42 Indiranagar 100 Feet Road",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560038",
        country: "India",
      },
    };

    const checkout1 = await request(app)
      .post("/api/checkout")
      .set("Authorization", `Bearer ${token}`)
      .send(checkoutPayload);
    expect(checkout1.status).toBe(201);
    const gatewayOrderId = checkout1.body.paymentSession.gatewayOrderId as string;

    // Duplicate checkout with same idempotencyKey returns same order
    const checkout2 = await request(app)
      .post("/api/checkout")
      .set("Authorization", `Bearer ${token}`)
      .send(checkoutPayload);
    expect(checkout2.body.order.id).toBe(checkout1.body.order.id);

    // Invalid signature must fail payment and never submit to POD
    const badSig = await request(app)
      .post("/api/checkout/verify-payment")
      .send({
        gatewayOrderId,
        gatewayPaymentId: "pay_tampered_123",
        gatewaySignature: "0000000000000000",
      });
    expect(badSig.status).toBe(400);

    // Valid signature confirms payment & submits to mock POD provider
    const validPayId = "pay_dev_verified_999";
    const validSig = computeDevGatewaySignature(gatewayOrderId, validPayId);
    const verifyRes = await request(app)
      .post("/api/checkout/verify-payment")
      .send({
        gatewayOrderId,
        gatewayPaymentId: validPayId,
        gatewaySignature: validSig,
        triggerSyncFulfilment: true,
      });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.order.status).toBe("SENT_TO_PRODUCTION");
    expect(verifyRes.body.order.fulfilment.provider).toBe("mock_qikink");
    expect(verifyRes.body.order.fulfilment.isSimulated).toBe(true);

    // Re-running fulfilment concurrently or sequentially must not create duplicate submissions
    const [dupRun1, dupRun2] = await Promise.all([
      processOrderFulfilmentJob(verifyRes.body.order.id),
      processOrderFulfilmentJob(verifyRes.body.order.id),
    ]);
    expect(dupRun1.success).toBe(true);
    expect(dupRun2.success).toBe(true);

    // Public order tracking verifies email/phone and returns backend-confirmed milestones only
    const orderNumber = verifyRes.body.order.orderNumber as string;
    expect(orderNumber.startsWith("NW-")).toBe(true);
    const trackWrongEmail = await request(app)
      .get("/api/orders/track")
      .query({ orderNumber, contact: "wrong@example.in" });
    expect(trackWrongEmail.status).toBe(403);

    const trackOk = await request(app)
      .get("/api/orders/track")
      .query({ orderNumber, contact: "client@nowear.in" });
    expect(trackOk.status).toBe(200);
    expect(trackOk.body.tracking.isSimulatedFulfilment).toBe(true);
    expect(
      trackOk.body.tracking.milestones.find((m: { key: string }) => m.key === "SENT_TO_PRODUCTION")
        .completed
    ).toBe(true);
    expect(
      trackOk.body.tracking.milestones.find((m: { key: string }) => m.key === "DELIVERED").completed
    ).toBe(false);

    // Admin syncs tracking from MockQikinkProvider -> PRODUCTION_ACCEPTED -> SHIPPED
    const adminLogin = await request(app).post("/api/auth/login").send({
      email: "admin@nowear.in",
      password: "Admin@Nowear2026!",
    });
    const adminToken = adminLogin.body.accessToken as string;
    const orderId = verifyRes.body.order.id as string;

    await request(app)
      .post(`/api/admin/orders/${orderId}/sync-tracking`)
      .set("Authorization", `Bearer ${adminToken}`);
    const shippedSync = await request(app)
      .post(`/api/admin/orders/${orderId}/sync-tracking`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(shippedSync.status).toBe(200);
    expect(shippedSync.body.order.status).toBe("SHIPPED");
    expect(shippedSync.body.order.shipments.length).toBe(1);

    // Customer return request & Admin refund
    const retRes = await request(app)
      .post(`/api/orders/my/${orderId}/returns`)
      .set("Authorization", `Bearer ${token}`)
      .send({ type: "REPLACEMENT", reason: "Size exchange needed", details: "Need L instead of M" });
    expect(retRes.status).toBe(201);

    const refundRes = await request(app)
      .post(`/api/admin/orders/${orderId}/refund`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ reason: "Customer requested cancellation/refund" });
    expect(refundRes.status).toBe(201);
    expect(refundRes.body.refund.status).toBe("PROCESSED");
  });

  it("handles fulfilment failures cleanly and keeps Qikink live adapter guarded against unverified calls", async () => {
    const prodRes = await request(app).get("/api/catalog/products/studio-380-heavyweight-hoodie");
    const variantId = prodRes.body.product.variants[0].id as string;

    const checkout = await request(app).post("/api/checkout").send({
      idempotencyKey: "idem-fail-pincode-999999",
      paymentMethod: "DEV_TEST_GATEWAY",
      directItem: { variantId, quantity: 1 },
      shippingAddress: {
        fullName: "Test Buyer",
        phone: "9876543210",
        email: "buyer@example.in",
        line1: "123 Unserviceable Lane",
        city: "Nowhere",
        state: "Karnataka",
        pincode: "999999",
        country: "India",
      },
    });
    expect(checkout.status).toBe(201);

    const devConfirm = await request(app)
      .post("/api/checkout/dev-confirm")
      .send({ gatewayOrderId: checkout.body.paymentSession.gatewayOrderId });
    expect(devConfirm.status).toBe(200);
    expect(devConfirm.body.order.status).toBe("FULFILMENT_FAILED");
    expect(devConfirm.body.order.fulfilment.attempts).toHaveLength(1);
    expect(devConfirm.body.order.fulfilment.attempts[0].success).toBe(false);

    // Verify QikinkProvider refuses unconfigured live execution rather than inventing endpoints
    const liveAdapter = new QikinkProvider();
    expect(liveAdapter.isSimulated).toBe(false);
    await expect(
      liveAdapter.createOrder({
        orderId: "o1",
        orderNumber: "KR-1",
        idempotencyKey: "k1",
        shippingAddress: checkout.body.order.shippingAddress,
        items: [],
        totalPaise: 1000,
      })
    ).rejects.toThrow(/QIKINK_UNCONFIGURED|QIKINK_MERCHANT_API_PENDING_VERIFICATION/);
  });

  it("rejects invalid Razorpay webhook signatures", async () => {
    const body = JSON.stringify({ event: "payment.captured", payload: {} });
    const bad = await request(app)
      .post("/api/webhooks/razorpay")
      .set("Content-Type", "application/json")
      .set("X-Razorpay-Signature", crypto.randomBytes(16).toString("hex"))
      .send(body);
    expect(bad.status).toBe(401);
  });

  it("supports admin coupons, categories, website content updates, and customer product reviews", async () => {
    const adminLogin = await request(app).post("/api/auth/login").send({
      email: "admin@nowear.in",
      password: "Admin@Nowear2026!",
    });
    const adminToken = adminLogin.body.accessToken as string;

    const newCat = await request(app)
      .post("/api/admin/categories")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Sweatshirts", slug: "sweatshirts", sortOrder: 9 });
    expect(newCat.status).toBe(201);
    expect(newCat.body.category.slug).toBe("sweatshirts");

    const newCoupon = await request(app)
      .post("/api/admin/coupons")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        code: "NOWEAR15",
        description: "15% seasonal preview",
        discountType: "PERCENTAGE",
        discountValue: 15,
        minOrderPaise: 100000,
      });
    expect(newCoupon.status).toBe(201);
    expect(newCoupon.body.coupon.code).toBe("NOWEAR15");

    const contentUpdate = await request(app)
      .patch("/api/admin/content")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ announcementText: "Complimentary Express Shipping Across India" });
    expect(contentUpdate.status).toBe(200);

    const publicContent = await request(app).get("/api/catalog/content");
    expect(publicContent.status).toBe(200);
    expect(publicContent.body.content.announcementText).toBe(
      "Complimentary Express Shipping Across India"
    );

    const custLogin = await request(app).post("/api/auth/login").send({
      email: "client@nowear.in",
      password: "Client@Nowear2026!",
    });
    const custToken = custLogin.body.accessToken as string;

    const revRes = await request(app)
      .post("/api/catalog/products/monolith-drop-shoulder-tee/reviews")
      .set("Authorization", `Bearer ${custToken}`)
      .send({
        rating: 5,
        title: "Immaculate 240 GSM structure",
        comment: "Clean neckline and crisp print quality.",
        city: "Bengaluru",
      });
    expect(revRes.status).toBe(201);
    expect(revRes.body.review.isDemoData).toBe(false);

    // Newsletter subscription & Admin listing + customer RBAC check
    const subRes = await request(app)
      .post("/api/catalog/newsletter")
      .send({ email: "collector@nowear.in" });
    expect(subRes.status).toBe(201);

    const custNewsletterDenied = await request(app)
      .get("/api/admin/newsletter")
      .set("Authorization", `Bearer ${custToken}`);
    expect(custNewsletterDenied.status).toBe(403);

    const adminNewsletter = await request(app)
      .get("/api/admin/newsletter")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(adminNewsletter.status).toBe(200);
    expect(
      adminNewsletter.body.subscribers.some(
        (s: { email: string }) => s.email === "collector@nowear.in"
      )
    ).toBe(true);
  });
});
