import { notFound } from "next/navigation";
import Image from "next/image";
import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { ModalOverlay } from "@/components/ModalOverlay";
import { ProductInteractiveControls } from "@/components/ProductInteractiveControls";
import mongoose from "mongoose";

export default async function ProductModal({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectToDatabase();
  const product = await Product.findById(id).lean();

  if (!product || !product.isActive) {
    notFound();
  }

  const prodId = product._id.toString();

  return (
    <ModalOverlay>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
        <div className="relative aspect-square rounded-xl bg-slate-100 overflow-hidden">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 400px"
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400">
              No Image
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              {product.category}
            </span>
            <h2 className="text-lg font-bold text-slate-900 mt-1 mb-2 leading-snug">
              {product.name}
            </h2>
            <div className="text-2xl font-extrabold text-slate-900 mb-3">
              ₹{product.price.toLocaleString("en-IN")}
            </div>
            <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">
              {product.description}
            </p>
          </div>

          <ProductInteractiveControls
            productId={prodId}
            name={product.name}
            price={product.price}
            image={product.image || ""}
            stock={product.stock}
            variants={product.variants || []}
          />
        </div>
      </div>
    </ModalOverlay>
  );
}
