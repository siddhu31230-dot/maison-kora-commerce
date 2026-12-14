import bcrypt from "bcryptjs";
import { env } from "../config/env.js";
import { db } from "../db/store.js";
import { AppError } from "../middleware/errorHandler.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../middleware/auth.js";

function sanitizeUser(user: {
  id: string;
  email: string;
  phone: string | null;
  name: string;
  role: "CUSTOMER" | "ADMIN";
  isActive: boolean;
  createdAt: Date;
}) {
  return {
    id: user.id,
    email: user.email,
    phone: user.phone,
    name: user.name,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

export async function registerUser(input: {
  name: string;
  email: string;
  phone?: string;
  password: string;
  sessionId?: string;
}) {
  const existing = await db.findUserByEmail(input.email.trim().toLowerCase());
  if (existing) {
    throw new AppError(409, "EMAIL_EXISTS", "An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(input.password, env.BCRYPT_ROUNDS);
  const user = await db.createUser({
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim() || null,
    name: input.name.trim(),
    passwordHash,
    role: "CUSTOMER",
    isActive: true,
  });

  if (input.sessionId) {
    await db.mergeSessionCartToUser(input.sessionId, user.id);
  }

  return {
    user: sanitizeUser(user),
    accessToken: signAccessToken(user),
    refreshToken: signRefreshToken(user),
  };
}

export async function loginUser(input: {
  email: string;
  password: string;
  sessionId?: string;
}) {
  const user = await db.findUserByEmail(input.email.trim().toLowerCase());
  if (!user || !user.isActive) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  if (input.sessionId) {
    await db.mergeSessionCartToUser(input.sessionId, user.id);
  }

  return {
    user: sanitizeUser(user),
    accessToken: signAccessToken(user),
    refreshToken: signRefreshToken(user),
  };
}

export async function refreshAuthTokens(refreshToken: string) {
  try {
    const payload = verifyRefreshToken(refreshToken);
    const user = await db.findUserById(payload.sub);
    if (!user || !user.isActive) {
      throw new AppError(401, "UNAUTHORIZED", "Account inactive or not found");
    }
    return {
      user: sanitizeUser(user),
      accessToken: signAccessToken(user),
      refreshToken: signRefreshToken(user),
    };
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(401, "INVALID_REFRESH_TOKEN", "Invalid or expired refresh token");
  }
}

export async function getUserProfile(userId: string) {
  const user = await db.findUserById(userId);
  if (!user) throw new AppError(404, "USER_NOT_FOUND", "User not found");
  const addresses = await db.listAddressesByUser(userId);
  return { user: sanitizeUser(user), addresses };
}

export async function updateUserProfile(
  userId: string,
  patch: { name?: string; phone?: string | null }
) {
  const updated = await db.updateUser(userId, patch);
  if (!updated) throw new AppError(404, "USER_NOT_FOUND", "User not found");
  return sanitizeUser(updated);
}

export async function addUserAddress(
  userId: string,
  input: {
    fullName: string;
    phone: string;
    line1: string;
    line2?: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
    isDefault?: boolean;
  }
) {
  return db.createAddress({
    userId,
    fullName: input.fullName.trim(),
    phone: input.phone.trim(),
    line1: input.line1.trim(),
    line2: input.line2?.trim() || null,
    landmark: input.landmark?.trim() || null,
    city: input.city.trim(),
    state: input.state.trim(),
    pincode: input.pincode.trim(),
    country: "India",
    isDefault: Boolean(input.isDefault),
  });
}

export async function removeUserAddress(userId: string, addressId: string) {
  const deleted = await db.deleteAddress(userId, addressId);
  if (!deleted) throw new AppError(404, "ADDRESS_NOT_FOUND", "Address not found");
}
