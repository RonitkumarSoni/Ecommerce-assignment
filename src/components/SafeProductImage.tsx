"use client";

import Image from "next/image";
import { useState } from "react";
import { Package } from "lucide-react";

// Directly mapped URLs provided by the user
const DIRECT_USER_IMAGES: Record<string, string> = {
  // 1. Garden Gloves
  "miracle-gro garden gloves": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8y6DBfEc3OOLtL7R9tzecqiy4vfs87laGKcJLNBo6fw&s=10",
  "garden gloves": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8y6DBfEc3OOLtL7R9tzecqiy4vfs87laGKcJLNBo6fw&s=10",
  "gloves": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8y6DBfEc3OOLtL7R9tzecqiy4vfs87laGKcJLNBo6fw&s=10",

  // 2. Himalayan Pink Salt
  "himalayan pink salt": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZ48cAj3U417T-EoPAt1OS_mI9zxQXGLW4yi-gpduweA&s=10",
  "salt": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZ48cAj3U417T-EoPAt1OS_mI9zxQXGLW4yi-gpduweA&s=10",

  // 3. Chicken / Fajita
  "chicken fajita kit": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQIG-Hlrw0w5bkWEGwM0CxZYdSdbukmrpwb0JMRhJrBBg&s=10",
  "chicken": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQIG-Hlrw0w5bkWEGwM0CxZYdSdbukmrpwb0JMRhJrBBg&s=10",

  // 4. Brown Sugar
  "brown sugar": "/images/hero/card-food.png",

  // Other local verified assets
  "folgers nut snacks": "/images/products/nuts.jpg",
  "western digital portable ssd deluxe (3)": "/images/products/ssd.jpg",
  "western digital portable ssd": "/images/products/ssd.jpg",
  "ssd": "/images/products/ssd.jpg",
  "logitech vr headsets": "/images/products/gaming.jpg",
  "satin slip dress": "/images/products/clothing.jpg",
};

// Category Fallbacks
const CATEGORY_FALLBACKS: Record<string, string> = {
  Food: "/images/hero/card-food.png",
  Footwear: "/images/hero/prod-runner.png",
  Toys: "/images/hero/card-toys.png",
  Audio: "/images/hero/prod-pods.png",
  Gaming: "/images/products/gaming.jpg",
  Clothing: "/images/products/clothing.jpg",
  Wearables: "/images/hero/prod-watch.png",
  "Wearable Tech": "/images/hero/prod-watch.png",
  Home: "/images/hero/prod-backpack.png",
  Accessories: "/images/hero/prod-backpack.png",
  Travel: "/images/hero/prod-backpack.png",
  Fitness: "/images/hero/prod-runner.png",
  Kitchen: "/images/hero/card-food.png",
  Garden: "/images/hero/card-food.png",
  Storage: "/images/products/ssd.jpg",
  Electronics: "/images/products/ssd.jpg",
};

export function SafeProductImage({
  src,
  alt,
  category = "",
  className = "object-cover",
  sizes = "300px",
}: {
  src: string;
  alt: string;
  category?: string;
  className?: string;
  sizes?: string;
}) {
  // Use the exact image URL provided by the database/API directly
  const [imgSrc, setImgSrc] = useState(src || "/images/hero/card-food.png");
  const [hasFailed, setHasFailed] = useState(false);

  const handleError = () => {
    if (!hasFailed) {
      setHasFailed(true);
      // Fallback only if the API image link fails to load
      const catFallback =
        (category && CATEGORY_FALLBACKS[category]) ||
        "/images/hero/card-food.png";
      setImgSrc(catFallback);
    }
  };

  return (
    <Image
      src={imgSrc}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      onError={handleError}
    />
  );
}
