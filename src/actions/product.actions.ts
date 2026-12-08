"use server";

import { requireAdmin } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { revalidatePath } from "next/cache";

export async function createProductAction(formData: FormData) {
  await requireAdmin();
  await connectToDatabase();

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const price = Number(formData.get("price"));
  const stock = Number(formData.get("stock"));
  const category = formData.get("category") as string;
  const brand = (formData.get("brand") as string) || "Zenith";
  const image = formData.get("image") as string;

  if (!name || isNaN(price) || price < 0) {
    return { success: false, message: "Valid name and positive price are required." };
  }

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  await Product.create({
    name,
    slug,
    description,
    price,
    stock: stock || 0,
    category: category || "General",
    brand,
    image: image || "",
    images: image ? [image] : [],
    variants: [{ name: "Option", options: ["Standard"] }],
    isActive: true,
  });

  revalidatePath("/products");
  revalidatePath("/admin/products");
  revalidatePath("/admin");

  return { success: true };
}

export async function updateProductAction(id: string, formData: FormData) {
  await requireAdmin();
  await connectToDatabase();

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const price = Number(formData.get("price"));
  const stock = Number(formData.get("stock"));
  const category = formData.get("category") as string;
  const brand = formData.get("brand") as string;
  const image = formData.get("image") as string;
  const isActive = formData.get("isActive") === "true";

  await Product.findByIdAndUpdate(id, {
    name,
    description,
    price,
    stock,
    category,
    brand,
    image,
    isActive,
  });

  revalidatePath(`/products/${id}`);
  revalidatePath("/products");
  revalidatePath("/admin/products");

  return { success: true };
}

export async function deleteProductAction(id: string) {
  await requireAdmin();
  await connectToDatabase();

  // Part G4: Soft-delete (isActive: false) to preserve historic order integrity
  await Product.findByIdAndUpdate(id, { isActive: false });

  revalidatePath(`/products/${id}`);
  revalidatePath("/products");
  revalidatePath("/admin/products");

  return { success: true };
}
