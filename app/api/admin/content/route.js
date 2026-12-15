import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { ensureSeededContent } from "@/lib/portfolioDb";

async function isAuthenticated() {
  const cookieStore = await cookies();
  const session = cookieStore.get("admin_session");
  return session?.value === "authenticated";
}

function serializeDoc(doc) {
  return {
    ...doc,
    _id: doc._id.toString(),
  };
}

export async function GET() {
  try {
    if (!(await isAuthenticated())) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { itemsCol, settingsCol } = await ensureSeededContent();
    const allItems = await itemsCol
      .find({})
      .sort({ order: 1, createdAt: 1 })
      .toArray();
    const profileDoc = await settingsCol.findOne({ key: "profile" });

    const serialized = allItems.map(serializeDoc);

    return NextResponse.json({
      success: true,
      profile: profileDoc ? serializeDoc(profileDoc) : null,
      projects: serialized.filter((i) => i.section === "projects"),
      skills: serialized.filter((i) => i.section === "skills"),
      experience: serialized.filter((i) => i.section === "experience"),
      education: serialized.filter((i) => i.section === "education"),
      certifications: serialized.filter((i) => i.section === "certifications"),
    });
  } catch (error) {
    console.error("GET /api/admin/content error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load content from database." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    if (!(await isAuthenticated())) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { section, data } = body || {};

    if (!section || !data) {
      return NextResponse.json(
        { success: false, message: "Section and data are required." },
        { status: 400 }
      );
    }

    const { itemsCol } = await ensureSeededContent();
    const now = new Date();
    const count = await itemsCol.countDocuments({ section });

    const newDoc = {
      ...data,
      section,
      order: count + 1,
      createdAt: now,
      updatedAt: now,
    };

    const result = await itemsCol.insertOne(newDoc);

    return NextResponse.json({
      success: true,
      message: "Added successfully",
      item: { ...newDoc, _id: result.insertedId.toString() },
    });
  } catch (error) {
    console.error("POST /api/admin/content error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to add item." },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    if (!(await isAuthenticated())) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { section, id, data } = body || {};

    if (!section || !data) {
      return NextResponse.json(
        { success: false, message: "Section and data are required." },
        { status: 400 }
      );
    }

    const { itemsCol, settingsCol } = await ensureSeededContent();
    const now = new Date();

    if (
      section === "profile" ||
      section === "contact" ||
      section === "headers" ||
      section === "resume"
    ) {
      await settingsCol.updateOne(
        { key: "profile" },
        {
          $set: {
            ...data,
            updatedAt: now,
          },
        },
        { upsert: true }
      );
      return NextResponse.json({
        success: true,
        message: "Updated successfully",
      });
    }

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Item ID is required." },
        { status: 400 }
      );
    }

    const cleanData = { ...data };
    delete cleanData._id;

    await itemsCol.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          ...cleanData,
          updatedAt: now,
        },
      }
    );

    return NextResponse.json({
      success: true,
      message: "Updated successfully",
    });
  } catch (error) {
    console.error("PUT /api/admin/content error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update item." },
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
        { success: false, message: "Item ID is required." },
        { status: 400 }
      );
    }

    const { itemsCol } = await ensureSeededContent();
    await itemsCol.deleteOne({ _id: new ObjectId(id) });

    return NextResponse.json({
      success: true,
      message: "Deleted successfully",
    });
  } catch (error) {
    console.error("DELETE /api/admin/content error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete item." },
      { status: 500 }
    );
  }
}
