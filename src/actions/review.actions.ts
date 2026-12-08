"use server";

import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Review } from "@/models/Review";
import { Product } from "@/models/Product";
import { Order } from "@/models/Order";
import { revalidatePath } from "next/cache";

export async function addReviewAction(productId: string, rating: number, comment: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, message: "Authentication required" };
  }

  await connectToDatabase();

  // Part F4: Verified purchase check (must have a DELIVERED order containing this product)
  const hasPurchased = await Order.findOne({
    user: session.user.id,
    status: "DELIVERED",
    "items.product": productId,
  });

  if (!hasPurchased) {
    return {
      success: false,
      message: "Only verified buyers with delivered orders can review this product.",
    };
  }

  // Update or insert review
  await Review.findOneAndUpdate(
    { product: productId, user: session.user.id },
    { rating, comment },
    { upsert: true, new: true }
  );

  // Recalculate product rating & numReviews
  const allReviews = await Review.find({ product: productId });
  const numReviews = allReviews.length;
  const avgRating =
    numReviews > 0
      ? allReviews.reduce((sum, r) => sum + r.rating, 0) / numReviews
      : 0;

  await Product.findByIdAndUpdate(productId, {
    rating: Number(avgRating.toFixed(1)),
    numReviews,
  });

  revalidatePath(`/products/${productId}`);
  revalidatePath("/products");

  return { success: true };
}
