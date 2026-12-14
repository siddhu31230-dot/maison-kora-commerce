import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { db } from "../db/store.js";
import { UserRole } from "../db/types.js";
import { AppError } from "./errorHandler.js";

export interface AuthTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  type: "access" | "refresh";
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      cartSessionId?: string;
    }
  }
}

export function signAccessToken(user: { id: string; email: string; role: UserRole }): string {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role, type: "access" } satisfies AuthTokenPayload,
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
  );
}

export function signRefreshToken(user: { id: string; email: string; role: UserRole }): string {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role, type: "refresh" } satisfies AuthTokenPayload,
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
  );
}

export function verifyRefreshToken(token: string): AuthTokenPayload {
  const payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as AuthTokenPayload;
  if (payload.type !== "refresh") {
    throw new AppError(401, "INVALID_TOKEN", "Invalid refresh token");
  }
  return payload;
}

function extractBearerOrCookieToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies?.nowear_access_token) {
    return String(req.cookies.nowear_access_token);
  }
  if (req.cookies?.kora_access_token) {
    return String(req.cookies.kora_access_token);
  }
  return null;
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const sessionHeader = req.headers["x-cart-session"];
  if (typeof sessionHeader === "string" && sessionHeader.trim().length > 0) {
    req.cartSessionId = sessionHeader.trim().slice(0, 64);
  } else if (req.cookies?.nowear_cart_session) {
    req.cartSessionId = String(req.cookies.nowear_cart_session).slice(0, 64);
  } else if (req.cookies?.kora_cart_session) {
    req.cartSessionId = String(req.cookies.kora_cart_session).slice(0, 64);
  }

  const token = extractBearerOrCookieToken(req);
  if (!token) {
    next();
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthTokenPayload;
    if (payload.type === "access") {
      const user = await db.findUserById(payload.sub);
      if (user && user.isActive) {
        req.user = {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      }
    }
  } catch {
    // Optional auth ignores expired/invalid tokens; protected routes use requireAuth
  }
  next();
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = extractBearerOrCookieToken(req);
  if (!token) {
    next(new AppError(401, "UNAUTHORIZED", "Authentication required"));
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthTokenPayload;
    if (payload.type !== "access") {
      next(new AppError(401, "UNAUTHORIZED", "Invalid access token"));
      return;
    }
    const user = await db.findUserById(payload.sub);
    if (!user || !user.isActive) {
      next(new AppError(401, "UNAUTHORIZED", "User account inactive or missing"));
      return;
    }
    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
    next();
  } catch {
    next(new AppError(401, "UNAUTHORIZED", "Session expired or invalid token"));
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new AppError(401, "UNAUTHORIZED", "Authentication required"));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new AppError(403, "FORBIDDEN", "Insufficient permissions"));
      return;
    }
    next();
  };
}
