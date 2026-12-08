import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import mongoose from "mongoose";

// GET user cart from database
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const cart = await Cart.findOne({ user: session.user.id }).populate("items.product");

    if (!cart) {
      return NextResponse.json({ items: [] });
    }

    const validItems = cart.items
      .filter((item: any) => item.product && item.product.isActive)
      .map((item: any) => ({
        productId: item.product._id.toString(),
        name: item.product.name,
        price: item.product.price,
        image: item.product.image || item.product.images?.[0] || "",
        variant: item.variant || "",
        quantity: Math.min(item.quantity, item.product.stock || 1),
        stock: item.product.stock,
      }));

    return NextResponse.json({ items: validItems });
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

// PUT: merge or update cart in database
export async function PUT(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { items } = await req.json();
    await connectToDatabase();

    let cart = await Cart.findOne({ user: session.user.id });
    if (!cart) {
      cart = new Cart({ user: session.user.id, items: [] });
    }

    // Merge incoming items
    const mergedMap = new Map<string, number>();

    // Add existing DB items
    for (const it of cart.items) {
      const key = `${it.product.toString()}_${it.variant || ""}`;
      mergedMap.set(key, it.quantity);
    }

    // Merge incoming guest/client items
    for (const it of items || []) {
      const key = `${it.productId}_${it.variant || ""}`;
      const current = mergedMap.get(key) || 0;
      mergedMap.set(key, current + (it.quantity || 1));
    }

    const newItems = [];
    for (const [key, qty] of mergedMap.entries()) {
      const [prodId, variant] = key.split("_");
      if (mongoose.Types.ObjectId.isValid(prodId)) {
        const prod = await Product.findById(prodId);
        if (prod && prod.isActive && prod.stock > 0) {
          newItems.push({
            product: prod._id,
            variant: variant || "",
            quantity: Math.min(qty, prod.stock),
          });
        }
      }
    }

    cart.items = newItems;
    await cart.save();

    await cart.populate("items.product");
    const resultItems = cart.items.map((item: any) => ({
      productId: item.product._id.toString(),
      name: item.product.name,
      price: item.product.price,
      image: item.product.image || item.product.images?.[0] || "",
      variant: item.variant || "",
      quantity: item.quantity,
      stock: item.product.stock,
    }));

    return NextResponse.json({ items: resultItems });
  } catch {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
