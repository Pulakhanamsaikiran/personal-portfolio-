import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";

async function isAuthenticated() {
  const cookieStore = await cookies();
  const session = cookieStore.get("admin_session");
  return session?.value === "authenticated";
}

export async function GET(request) {
  try {
    if (!(await isAuthenticated())) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const filter = searchParams.get("filter") || "all"; // all | today | yesterday | custom
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const search = (searchParams.get("search") || "").trim();

    const query = {};
    const now = new Date();

    if (filter === "today") {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      query.createdAt = { $gte: start, $lte: end };
    } else if (filter === "yesterday") {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 0, 0, 0, 0);
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 23, 59, 59, 999);
      query.createdAt = { $gte: start, $lte: end };
    } else if (filter === "custom" && (from || to)) {
      query.createdAt = {};
      if (from) {
        query.createdAt.$gte = new Date(`${from}T00:00:00.000`);
      }
      if (to) {
        query.createdAt.$lte = new Date(`${to}T23:59:59.999`);
      }
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { message: { $regex: search, $options: "i" } },
      ];
    }

    const db = await getDatabase();
    const enquiriesCol = db.collection("enquiries");
    const docs = await enquiriesCol
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    const enquiries = docs.map((d) => ({
      ...d,
      _id: d._id.toString(),
      createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : null,
    }));

    return NextResponse.json({ success: true, enquiries });
  } catch (error) {
    console.error("GET /api/admin/enquiries error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch enquiries." },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    if (!(await isAuthenticated())) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Enquiry ID is required." },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    await db.collection("enquiries").deleteOne({ _id: new ObjectId(id) });

    return NextResponse.json({
      success: true,
      message: "Enquiry deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE /api/admin/enquiries error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete enquiry." },
      { status: 500 }
    );
  }
}
