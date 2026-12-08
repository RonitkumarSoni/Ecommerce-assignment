import Link from "next/link";
import Image from "next/image";
import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { SafeProductImage } from "@/components/SafeProductImage";
import { ArrowRight, ShieldCheck, Truck, RotateCcw, Search, ShoppingBag, Star, Zap, Flame, Sparkles } from "lucide-react";

export default async function HomePage() {
  await connectToDatabase();

  // 1. Featured Collection directly from database API / MongoDB
  const featuredProducts = await Product.find({ isActive: true, isFeatured: true })
    .limit(4)
    .lean();

  // Fallback to top products if isFeatured count is less than 4
  const featuredBestsellers = featuredProducts.length >= 4 
    ? featuredProducts 
    : await Product.find({ isActive: true })
        .sort({ rating: -1 })
        .limit(4)
        .lean();

  // 2. Query dynamic trending products from database
  const trendingProducts = await Product.find({ isActive: true })
    .sort({ rating: -1, price: -1 })
    .limit(8)
    .lean();

  // 3. Query new arrivals / deals from database
  const dealProducts = await Product.find({ isActive: true, price: { $lte: 1500 } })
    .sort({ rating: -1 })
    .limit(4)
    .lean();

  // 4. Popular departments
  const popularDepartments = [
    { name: "Electronics", count: "250+ Items", icon: "⚡" },
    { name: "Audio", count: "240+ Items", icon: "🎧" },
    { name: "Travel", count: "220+ Items", icon: "🎒" },
    { name: "Toys", count: "210+ Items", icon: "🧸" },
    { name: "Fitness", count: "170+ Items", icon: "🏃" },
    { name: "Wearable Tech", count: "120+ Items", icon: "⌚" },
    { name: "Footwear", count: "190+ Items", icon: "👟" },
    { name: "Food", count: "800+ Items", icon: "🥑" },
  ];

  return (
    <div className="relative min-h-screen space-y-16 pb-28">
      {/* 
        Background image ONLY for the top Hero area.
        Using absolute height (h-[580px]) so it NEVER reaches the bottom sections or overlaps with the footer.
      */}
      <div
        className="absolute top-0 left-0 right-0 h-160 -z-10 dark:hidden pointer-events-none"
        style={{
          backgroundImage: "url('/images/bg-light.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center top",
          backgroundRepeat: "no-repeat",
        }}
      />
      {/* Smooth soft gradient fade from hero background into clean content area */}
      <div className="absolute top-130 left-0 right-0 h-32 bg-linear-to-b from-transparent to-slate-50 dark:to-slate-950 -z-10 pointer-events-none" />

      {/* Hero Section matching exact reference layout */}
      <section className="pt-6 sm:pt-10 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto space-y-4">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#0a1628] dark:text-white leading-tight">
            Find Your Everyday{" "}
            <span className="text-[#1a73e8] dark:text-[#3b82f6]">
              Essentials
            </span>
          </h1>

          <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
            Shop smarter. Live better. Only at STRIDE.
          </p>

          <div className="pt-1">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0a1628] hover:bg-blue-950 dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-semibold text-xs shadow-md hover:shadow-lg transition-all"
            >
              Explore Collection <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Search Bar matching reference */}
          <div className="max-w-xl mx-auto pt-4">
            <form action="/products" method="GET" className="relative">
              <div className="flex items-center bg-white/95 dark:bg-slate-900/90 rounded-full border border-blue-100 dark:border-slate-700 shadow-md px-4 py-2 focus-within:ring-2 focus-within:ring-blue-500/30 transition-all">
                <Search className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                <input
                  type="text"
                  name="search"
                  autoComplete="off"
                  spellCheck="false"
                  placeholder="Search for products..."
                  className="w-full flex-1 bg-transparent border-0 outline-none ring-0 shadow-none focus:outline-none focus:ring-0 focus:border-0 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="w-7 h-7 rounded-full bg-[#0a1628] hover:bg-blue-900 dark:bg-blue-600 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Trust Badges - translucent white pill matching reference */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md py-3 px-6 rounded-full border border-white/80 dark:border-slate-800 shadow-sm text-center sm:text-left divide-y sm:divide-y-0 sm:divide-x divide-slate-200/60 dark:divide-slate-800">
          <div className="flex items-center justify-center sm:justify-start gap-3 py-1 sm:py-0 sm:px-3">
            <div className="p-1.5 rounded-lg text-blue-600 dark:text-blue-400">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs text-slate-900 dark:text-white leading-tight">Cash on Delivery</h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Shop with confidence</p>
            </div>
          </div>
          <div className="flex items-center justify-center sm:justify-start gap-3 py-1 sm:py-0 sm:px-3">
            <div className="p-1.5 rounded-lg text-blue-600 dark:text-blue-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs text-slate-900 dark:text-white leading-tight">100% Genuine Items</h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Authenticity guaranteed</p>
            </div>
          </div>
          <div className="flex items-center justify-center sm:justify-start gap-3 py-1 sm:py-0 sm:px-3">
            <div className="p-1.5 rounded-lg text-blue-600 dark:text-blue-400">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs text-slate-900 dark:text-white leading-tight">7-Day Free Returns</h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Hassle-free shopping</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Featured Category Cards with clean transparent background images */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Footwear */}
          <div className="bg-white/95 dark:bg-slate-900/90 rounded-2xl border border-white/80 dark:border-slate-800 p-5 shadow-sm flex items-center justify-between overflow-hidden relative group">
            <div className="space-y-1.5 z-10 max-w-[55%]">
              <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">Footwear</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium pb-2">Step in Style</p>
              <Link
                href="/products?category=Footwear"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0a1628] hover:bg-blue-900 dark:bg-blue-600 text-white text-[10px] font-semibold transition-all"
              >
                Shop Footwear <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="relative w-36 h-24 shrink-0 flex items-center justify-center">
              <Image
                src="/images/hero/shoe-clean.png"
                alt="Footwear Sneakers"
                fill
                sizes="150px"
                className="object-contain drop-shadow-sm group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          </div>

          {/* Card 2: Food */}
          <div className="bg-white/95 dark:bg-slate-900/90 rounded-2xl border border-white/80 dark:border-slate-800 p-5 shadow-sm flex items-center justify-between overflow-hidden relative group">
            <div className="space-y-1.5 z-10 max-w-[55%]">
              <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">Food</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium pb-2">Tasty & Healthy</p>
              <Link
                href="/products?category=Food"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0a1628] hover:bg-blue-900 dark:bg-blue-600 text-white text-[10px] font-semibold transition-all"
              >
                Shop Food <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="relative w-36 h-24 shrink-0 flex items-center justify-center rounded-2xl overflow-hidden shadow-inner">
              <Image
                src="/images/hero/card-food.png"
                alt="Healthy Food"
                fill
                sizes="150px"
                className="object-cover rounded-2xl drop-shadow-sm group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          </div>

          {/* Card 3: Toys */}
          <div className="bg-white/95 dark:bg-slate-900/90 rounded-2xl border border-white/80 dark:border-slate-800 p-5 shadow-sm flex items-center justify-between overflow-hidden relative group">
            <div className="space-y-1.5 z-10 max-w-[55%]">
              <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">Toys</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium pb-2">Play. Create. Imagine.</p>
              <Link
                href="/products?category=Toys"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0a1628] hover:bg-blue-900 dark:bg-blue-600 text-white text-[10px] font-semibold transition-all"
              >
                Shop Toys <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="relative w-36 h-24 shrink-0 flex items-center justify-center rounded-2xl overflow-hidden shadow-inner">
              <Image
                src="/images/hero/card-toys.png"
                alt="Toys Collection"
                fill
                sizes="150px"
                className="object-cover rounded-2xl drop-shadow-sm group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 1. Featured Collection Section matching reference with 4 clean transparent cards */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Featured Collection</h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Handpicked favorites, just for you.</p>
          </div>
          <Link
            href="/products"
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            View All <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredBestsellers.map((item: any) => {
            const productHref = `/products/${item._id || item.id || ""}`;
            const productImage = item.image || (item.images && item.images[0]) || "/images/hero/card-food.png";
            return (
              <div
                key={item._id?.toString() || item.id}
                className="bg-white/95 dark:bg-slate-900/90 rounded-2xl border border-white/80 dark:border-slate-800 p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <Link href={productHref} className="relative flex w-full h-36 rounded-xl overflow-hidden mb-3 bg-slate-50 dark:bg-slate-800/50 items-center justify-center">
                    <SafeProductImage
                      src={productImage}
                      alt={item.name}
                      category={item.category}
                      sizes="220px"
                      className="object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </Link>
                  <Link href={productHref}>
                    <h3 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1 hover:text-blue-600">
                      {item.name}
                    </h3>
                  </Link>
                  <div className="flex items-center gap-1 text-[10px] text-amber-500 mt-1 font-semibold">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-2.5 h-2.5 fill-amber-400 stroke-amber-400" />
                      ))}
                    </div>
                    <span>{item.rating || 4.5}</span>
                    <span className="text-slate-400 font-normal">({item.numReviews || item.reviews || "100+"})</span>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                    ₹{item.price.toLocaleString("en-IN")}
                  </span>
                  <Link
                    href={productHref}
                    className="w-7 h-7 rounded-full bg-[#0a1628] hover:bg-blue-900 dark:bg-blue-600 text-white flex items-center justify-center transition-colors"
                    title="View product"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Popular Departments Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-600" /> Popular Departments
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Explore over 6,800+ products across categories</p>
          </div>
          <Link
            href="/categories"
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            All Categories <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {popularDepartments.map((dept, idx) => (
            <Link
              key={idx}
              href={`/products?category=${encodeURIComponent(dept.name)}`}
              className="bg-white/95 dark:bg-slate-900/90 rounded-xl border border-white/80 dark:border-slate-800 p-3.5 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-600 transition-all flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center text-lg shrink-0 group-hover:scale-110 transition-transform">
                {dept.icon}
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-xs text-slate-900 dark:text-white truncate group-hover:text-blue-600">
                  {dept.name}
                </h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">{dept.count}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Trending Right Now (Dynamic from MongoDB with Exact Name Matching Fallbacks) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-500" /> Trending Right Now
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Most viewed and ordered items this week</p>
          </div>
          <Link
            href="/products?sort=rating"
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            Explore Trending <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {trendingProducts.map((p: any) => (
            <div
              key={p._id.toString()}
              className="bg-white/95 dark:bg-slate-900/90 rounded-2xl border border-white/80 dark:border-slate-800 p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <Link href={`/products/${p._id.toString()}`} className="block relative w-full h-40 rounded-xl overflow-hidden mb-3 bg-slate-50 dark:bg-slate-800">
                  <SafeProductImage
                    src={p.image}
                    alt={p.name}
                    category={p.category}
                    sizes="220px"
                    className="object-cover hover:scale-105 transition-transform duration-300"
                  />
                </Link>
                <div className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1">
                  {p.category}
                </div>
                <Link href={`/products/${p._id.toString()}`}>
                  <h3 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1 hover:text-blue-600">
                    {p.name}
                  </h3>
                </Link>
                <div className="flex items-center gap-1 text-[10px] text-amber-500 mt-1 font-semibold">
                  <Star className="w-2.5 h-2.5 fill-amber-400 stroke-amber-400" />
                  <span>{p.rating ? p.rating.toFixed(1) : "New"}</span>
                  {p.numReviews > 0 && <span className="text-slate-400">({p.numReviews})</span>}
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                  ₹{p.price.toLocaleString("en-IN")}
                </span>
                <Link
                  href={`/products/${p._id.toString()}`}
                  className="w-7 h-7 rounded-full bg-[#0a1628] hover:bg-blue-900 dark:bg-blue-600 text-white flex items-center justify-center transition-colors"
                  title="View details"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Budget Essentials Under ₹1,500 with Exact Name-Matched Images (Salt, Snacks, Kits) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="bg-linear-to-r from-blue-900 via-indigo-900 to-[#0a1628] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-[11px] font-semibold text-blue-200 mb-2">
                <Zap className="w-3 h-3 text-amber-400" /> Limited Time Offers
              </span>
              <h2 className="text-2xl font-black tracking-tight">Budget Essentials Under ₹1,500</h2>
              <p className="text-xs text-blue-200 mt-1">Quality lifestyle items with Free Cash on Delivery</p>
            </div>
            <Link
              href="/products?sort=price-low"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#0a1628] hover:bg-blue-50 font-bold text-xs shadow-md transition-all self-start sm:self-auto"
            >
              Shop All Deals <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
            {dealProducts.map((p: any) => (
              <div
                key={p._id.toString()}
                className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 p-3.5 flex flex-col justify-between hover:bg-white/15 transition-all"
              >
                <div>
                  <div className="relative w-full h-36 rounded-xl overflow-hidden mb-2.5 bg-black/20">
                    <SafeProductImage
                      src={p.image}
                      alt={p.name}
                      category={p.category}
                      sizes="200px"
                      className="object-cover"
                    />
                  </div>
                  <h4 className="font-semibold text-xs text-white line-clamp-1">{p.name}</h4>
                  <p className="text-[10px] text-blue-200 mt-0.5">{p.category}</p>
                </div>
                <div className="mt-3 pt-2 border-t border-white/10 flex items-center justify-between">
                  <span className="text-sm font-bold text-white">₹{p.price.toLocaleString("en-IN")}</span>
                  <Link
                    href={`/products/${p._id.toString()}`}
                    className="px-2.5 py-1 rounded-full bg-white text-[#0a1628] text-[10px] font-bold hover:bg-blue-100"
                  >
                    Buy COD
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
