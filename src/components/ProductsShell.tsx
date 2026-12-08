"use client";

import Link from "next/link";
import { useState } from "react";
import { LayoutGrid, Tag, Truck, ChevronLeft, ChevronRight, PanelLeftClose, PanelLeftOpen } from "lucide-react";

interface ProductsShellProps {
  categories: string[];
  brands: string[];
  children: React.ReactNode;
}

export function ProductsShell({ categories, brands, children }: ProductsShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="w-full px-2 sm:px-3 lg:px-4 pt-1 pb-2 relative h-[calc(100vh-76px)] overflow-hidden">
      <div className="flex flex-col lg:flex-row gap-3 items-stretch h-full">
        
        {/* Toggle Button when sidebar is collapsed */}
        {!sidebarOpen && (
          <div className="hidden lg:flex items-start pt-2 shrink-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2.5 rounded-2xl bg-white/95 dark:bg-slate-900/90 hover:bg-blue-50 dark:hover:bg-slate-800 text-blue-600 dark:text-blue-400 border border-white/80 dark:border-slate-800 shadow-md transition-all cursor-pointer group"
              title="Show Departments Sidebar"
              aria-label="Expand Sidebar"
            >
              <PanelLeftOpen className="w-4 h-4 transition-transform group-hover:scale-110" />
            </button>
          </div>
        )}

        {/* Left Sidebar (collapsible with transition) */}
        <aside
          className={`shrink-0 h-full overflow-hidden flex flex-col gap-2.5 transition-all duration-300 ease-in-out ${
            sidebarOpen
              ? "w-full lg:w-60 xl:w-64 opacity-100"
              : "w-0 hidden lg:hidden opacity-0 pointer-events-none"
          }`}
        >
          {/* Categories Card */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-md p-3.5 rounded-2xl border border-white/80 dark:border-slate-800 shadow-sm transition-colors flex-1 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  Departments
                </h3>
              </div>
              {/* Hide / Collapse Sidebar Button */}
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                title="Hide Sidebar"
                aria-label="Collapse Sidebar"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            {/* List with hidden scrollbar */}
            <ul className="space-y-0.5 text-xs flex-1 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              <li>
                <Link
                  href="/products"
                  className="block px-2.5 py-1.5 rounded-xl font-bold text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/40"
                >
                  All Products
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat}>
                  <Link
                    href={`/products?category=${encodeURIComponent(cat)}`}
                    className="flex items-center justify-between px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/70 hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium text-[11px]"
                  >
                    <span>{cat}</span>
                    <span className="text-[10px] text-slate-400">›</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Featured Brands */}
          <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-md p-3.5 rounded-2xl border border-white/80 dark:border-slate-800 shadow-sm transition-colors shrink-0">
            <div className="flex items-center gap-1.5 mb-2 pb-1.5 border-b border-slate-100 dark:border-slate-800">
              <Tag className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Popular Brands
              </h4>
            </div>
            <div className="flex flex-wrap gap-1">
              {brands.slice(0, 8).map((brand) => (
                <Link
                  key={brand}
                  href={`/products?brand=${encodeURIComponent(brand)}`}
                  className="px-2 py-0.5 rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700 text-[10px] font-medium text-slate-600 dark:text-slate-300 hover:border-blue-400 hover:text-blue-600 transition-colors"
                >
                  {brand}
                </Link>
              ))}
            </div>
          </div>

          {/* Value Props */}
          <div className="bg-gradient-to-br from-blue-900 to-[#0a1628] text-white p-3.5 rounded-2xl shadow-sm text-xs shrink-0 space-y-1">
            <div className="flex items-center gap-2 font-bold text-xs">
              <Truck className="w-3.5 h-3.5 text-cyan-400" /> Cash on Delivery
            </div>
            <p className="text-[10px] text-blue-200 leading-tight">
              Pay upon doorstep receipt across all pin codes in India.
            </p>
          </div>
        </aside>

        {/* Scrollable Right Product Viewport (Expands to 100% full width when sidebar is hidden) */}
        <section className="flex-1 min-w-0 h-full overflow-y-auto pr-1 pb-10 transition-all duration-300">
          {children}
        </section>
      </div>
    </div>
  );
}
