import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import mongoose from "mongoose";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const ids = searchParams.get("ids");
    const category = searchParams.get("category");
    const limit = Number(searchParams.get("limit")) || 20;

    await connectToDatabase();

    const query: any = { isActive: true };

    if (ids) {
      const idArray = ids.split(",").filter((id) => mongoose.Types.ObjectId.isValid(id));
      query._id = { $in: idArray };
    }

    if (category) {
      query.category = category;
    }

    const products = await Product.find(query).limit(limit).lean();
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ message: "Error fetching products" }, { status: 500 });
  }
}
