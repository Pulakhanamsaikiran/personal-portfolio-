import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/mongodb";
import { hashPassword, verifyPassword } from "@/lib/auth";

const DEFAULT_ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || "admin@gmail.com"
).toLowerCase();
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "123456";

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

    const db = await getDatabase();
    const adminsCollection = db.collection("admins");

    const existingAdmin = await adminsCollection.findOne({ email });

    if (!existingAdmin && email !== DEFAULT_ADMIN_EMAIL) {
      return NextResponse.json(
        { success: false, message: "Account Not Found" },
        { status: 404 }
      );
    }

    const isValid = existingAdmin?.passwordHash
      ? verifyPassword(password, existingAdmin.passwordHash)
      : password === DEFAULT_ADMIN_PASSWORD;

    if (!isValid) {
      return NextResponse.json(
        { success: false, message: "Invalid Credentials" },
        { status: 401 }
      );
    }

    const now = new Date();
    const updateFields = {
      email,
      role: "admin",
      lastLoginAt: now,
      updatedAt: now,
    };

    if (!existingAdmin?.passwordHash) {
      updateFields.passwordHash = hashPassword(password);
    }

    await adminsCollection.updateOne(
      { email },
      {
        $set: updateFields,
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
