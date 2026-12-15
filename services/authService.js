import "server-only";

import bcrypt from "bcryptjs";

import { connectDB } from "../lib/mongodb.js";
import User from "../models/User.js";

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

async function linkGoogleIdentity(user, googleId) {
  // Never overwrite a different Google identity if concurrent callbacks race.
  const linkedUser = await User.findOneAndUpdate(
    {
      _id: user._id,
      $or: [
        { googleId: { $exists: false } },
        { googleId: null },
        { googleId },
      ],
    },
    {
      $set: {
        googleId,
        emailVerified: true,
      },
      $addToSet: {
        authProviders: "google",
      },
    },
    { new: true }
  ).select("+googleId");

  if (!linkedUser) {
    throw new Error("GOOGLE_ACCOUNT_CONFLICT");
  }

  return toSafeUser(linkedUser);
}

export async function findOrCreateGoogleUser({
  googleId,
  email,
  name,
}) {
  await connectDB();

  // Prefer the already-linked identity, then safely link a verified email.
  let user = await User.findOne({ googleId }).select("+googleId");

  if (!user) {
    user = await User.findOne({ email }).select("+googleId");
  }

  if (user) {
    if (user.status !== "active") {
      throw new Error("USER_BLOCKED");
    }

    if (user.googleId && user.googleId !== googleId) {
      throw new Error("GOOGLE_ACCOUNT_CONFLICT");
    }

    return linkGoogleIdentity(user, googleId);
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
    if (error.code !== 11000) {
      throw error;
    }

    // A concurrent callback may have created the email or linked the ID.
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

    return linkGoogleIdentity(existingUser, googleId);
  }
}
