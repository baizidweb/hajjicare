import "server-only";

import bcrypt from "bcryptjs";

import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

const PASSWORD_HASH_ROUNDS = 12;

function toSafeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function registerUser(data) {
  await connectDB();

  const existingUser = await User.findOne({
    email: data.email,
  }).select("_id");

  if (existingUser) {
    throw new Error("EMAIL_EXISTS");
  }

  const hashedPassword = await bcrypt.hash(
    data.password,
    PASSWORD_HASH_ROUNDS
  );

  try {
    const user = await User.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      authProviders: ["password"],
      role: "user",
      status: "active",
    });

    return toSafeUser(user);
  } catch (error) {
    if (error.code === 11000) {
      throw new Error("EMAIL_EXISTS");
    }

    throw error;
  }
}

export async function authenticateUser(data) {
  await connectDB();

  const user = await User.findOne({
    email: data.email,
    status: "active",
  }).select("+password name email role status");

  if (!user?.password) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const passwordMatches = await bcrypt.compare(
    data.password,
    user.password
  );

  if (!passwordMatches) {
    throw new Error("INVALID_CREDENTIALS");
  }

  return toSafeUser(user);
}

export async function findOrCreateGoogleUser({
  googleId,
  email,
  name,
}) {
  await connectDB();

  // First check whether this Google identity is already linked.
  let user = await User.findOne({
    googleId,
  }).select("+googleId");

  // If not linked, check for an existing account with the verified email.
  if (!user) {
    user = await User.findOne({
      email,
    }).select("+googleId");
  }

  if (user) {
    if (user.status !== "active") {
      throw new Error("USER_BLOCKED");
    }

    // Do not replace an account's already-linked Google identity.
    if (user.googleId && user.googleId !== googleId) {
      throw new Error("GOOGLE_ACCOUNT_CONFLICT");
    }

    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          googleId,
          emailVerified: true,
        },
        $addToSet: {
          authProviders: "google",
        },
      }
    );

    return toSafeUser(user);
  }

  try {
    const newUser = await User.create({
      name: name || email.split("@")[0],
      email,
      googleId,
      emailVerified: true,
      authProviders: ["google"],
      role: "user",
      status: "active",
    });

    return toSafeUser(newUser);
  } catch (error) {
    // Recover safely if two Google sign-in requests create the same account.
    if (error.code !== 11000) {
      throw error;
    }

    const existingUser = await User.findOne({
      $or: [{ googleId }, { email }],
    }).select("+googleId");

    if (!existingUser || existingUser.status !== "active") {
      throw new Error("GOOGLE_ACCOUNT_CONFLICT");
    }

    if (
      existingUser.googleId &&
      existingUser.googleId !== googleId
    ) {
      throw new Error("GOOGLE_ACCOUNT_CONFLICT");
    }

    await User.updateOne(
      { _id: existingUser._id },
      {
        $set: {
          googleId,
          emailVerified: true,
        },
        $addToSet: {
          authProviders: "google",
        },
      }
    );

    return toSafeUser(existingUser);
  }
}
