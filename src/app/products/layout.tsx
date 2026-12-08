import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { ProductsShell } from "@/components/ProductsShell";

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connectToDatabase();
  const categories = await Product.distinct("category", { isActive: true });
  const brands = await Product.distinct("brand", { isActive: true });

  return (
    <ProductsShell categories={categories} brands={brands}>
      {children}
    </ProductsShell>
  );
}
