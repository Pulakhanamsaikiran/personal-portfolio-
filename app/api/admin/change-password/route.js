import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/mongodb";
import { hashPassword, verifyPassword } from "@/lib/auth";

const DEFAULT_ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || "admin@gmail.com"
).toLowerCase();
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "123456";

export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get("admin_session");
    if (!session || session.value !== "authenticated") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const email = String(body?.email || DEFAULT_ADMIN_EMAIL)
      .trim()
      .toLowerCase();
    const currentPassword = String(body?.currentPassword || "");
    const newPassword = String(body?.newPassword || "");
    const confirmPassword = String(body?.confirmPassword || "");

    if (!currentPassword || !newPassword || !confirmPassword) {
      return NextResponse.json(
        { success: false, message: "All password fields are required." },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: "New password must be at least 6 characters.",
        },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "New password and confirm password do not match.",
        },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const adminsCol = db.collection("admins");
    const existingAdmin = await adminsCol.findOne({ email });

    const isCurrentValid = existingAdmin?.passwordHash
      ? verifyPassword(currentPassword, existingAdmin.passwordHash)
      : currentPassword === DEFAULT_ADMIN_PASSWORD;

    if (!isCurrentValid) {
      return NextResponse.json(
        { success: false, message: "Current password is incorrect." },
        { status: 401 }
      );
    }

    const now = new Date();
    const newPasswordHash = hashPassword(newPassword);

    await adminsCol.updateOne(
      { email },
      {
        $set: {
          email,
          passwordHash: newPasswordHash,
          role: "admin",
          updatedAt: now,
        },
        $setOnInsert: {
          createdAt: now,
        },
      },
      { upsert: true }
    );

    return NextResponse.json({
      success: true,
      message: "Password updated and saved to database.",
    });
  } catch (error) {
    console.error("Change password error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update password." },
      { status: 500 }
    );
  }
}
