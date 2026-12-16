import crypto from "crypto";
import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/mongodb";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@gmail.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "123456";

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "Email and password are required." },
        { status: 400 }
      );
    }

    if (email !== ADMIN_EMAIL.toLowerCase()) {
      return NextResponse.json(
        { success: false, message: "Account Not Found" },
        { status: 404 }
      );
    }

    if (password !== ADMIN_PASSWORD) {
      return NextResponse.json(
        { success: false, message: "Invalid Credentials" },
        { status: 401 }
      );
    }

    const db = await getDatabase();
    const adminsCollection = db.collection("admins");

    const now = new Date();
    const passwordHash = hashPassword(password);

    await adminsCollection.updateOne(
      { email },
      {
        $set: {
          email,
          passwordHash,
          role: "admin",
          lastLoginAt: now,
          updatedAt: now,
        },
        $setOnInsert: {
          createdAt: now,
        },
      },
      { upsert: true }
    );

    const response = NextResponse.json({
      success: true,
      message: "Login Successful",
      admin: {
        email,
        role: "admin",
        lastLoginAt: now.toISOString(),
      },
    });

    response.cookies.set("admin_session", "authenticated", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (error) {
    console.error("Admin login error:", error);
    const isMissingEnv = error?.message === "MONGODB_URI_MISSING";
    return NextResponse.json(
      {
        success: false,
        message: isMissingEnv
          ? "MONGODB_URI is not set in Vercel Environment Variables."
          : "Database connection failed. Check MONGODB_URI & MongoDB Atlas IP Access (0.0.0.0/0).",
      },
      { status: 500 }
    );
  }
}
