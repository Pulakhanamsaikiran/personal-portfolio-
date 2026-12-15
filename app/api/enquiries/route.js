import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/mongodb";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[6-9][0-9]{9}$/;

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const phone = String(body?.phone || "").trim();
    const message = String(body?.message || "").trim();

    if (name.length < 2) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid name (min 2 characters)." },
        { status: 400 }
      );
    }

    if (!PHONE_REGEX.test(phone)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please enter a valid 10-digit mobile number starting with 6-9.",
        },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (message.length < 10) {
      return NextResponse.json(
        { success: false, message: "Please enter project details (min 10 characters)." },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const enquiriesCol = db.collection("enquiries");

    const now = new Date();
    const doc = {
      name,
      email,
      phone,
      message,
      createdAt: now,
    };

    const result = await enquiriesCol.insertOne(doc);

    return NextResponse.json(
      {
        success: true,
        message: "Your enquiry has been submitted successfully!",
        enquiry: { ...doc, _id: result.insertedId.toString() },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/enquiries error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to submit enquiry. Please try again." },
      { status: 500 }
    );
  }
}
