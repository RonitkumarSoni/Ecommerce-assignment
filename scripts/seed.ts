import fs from "fs";
import path from "path";
import dotenv from "dotenv";

// Load .env.local explicitly before importing mongodb connection
const envPath = path.resolve(process.cwd(), ".env.local");
dotenv.config({ path: envPath });

import bcrypt from "bcryptjs";
import { connectToDatabase } from "../src/lib/mongodb";
import { User, Product } from "../src/models";

async function seed() {
  console.log("Connecting to MongoDB Atlas...");
  console.log("Using URI:", process.env.MONGODB_URI ? "URI Found" : "URI Missing");
  await connectToDatabase();
  console.log("Connected successfully!");

  // 1. Seed Default Admin User
  const adminEmail = "admin@zenithstore.com";
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    const hashedPassword = await bcrypt.hash("Admin@123456", 10);
    admin = await User.create({
      name: "Zenith Admin",
      email: adminEmail,
      password: hashedPassword,
      role: "ADMIN",
    });
    console.log("✓ Default Admin created: admin@zenithstore.com / Admin@123456");
  } else {
    console.log("✓ Admin already exists:", admin.email);
  }

  // 2. Seed Test Normal User
  const userEmail = "customer@zenithstore.com";
  let user = await User.findOne({ email: userEmail });
  if (!user) {
    const hashedPassword = await bcrypt.hash("User@123456", 10);
    user = await User.create({
      name: "Demo Customer",
      email: userEmail,
      password: hashedPassword,
      role: "USER",
    });
    console.log("✓ Demo Customer created: customer@zenithstore.com / User@123456");
  } else {
    console.log("✓ Demo Customer already exists:", user.email);
  }

  // 3. Seed Products from products.json
  const productsFilePath = path.join(process.cwd(), "products.json");
  if (fs.existsSync(productsFilePath)) {
    console.log("Reading products.json...");
    const rawData = fs.readFileSync(productsFilePath, "utf-8");
    const productsData = JSON.parse(rawData);

    const existingCount = await Product.countDocuments();
    console.log(`Existing products in DB: ${existingCount}`);

    if (existingCount === 0) {
      console.log(`Seeding ${productsData.length} products into MongoDB...`);
      const docs = productsData.map((p: any) => ({
        id: p.id,
        name: p.name,
        slug: p.slug || p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        description: p.description || "",
        price: p.price || 0,
        stock: p.stock !== undefined ? p.stock : 20,
        category: p.category || "General",
        subCategory: p.subcategory || p.subCategory || "",
        brand: p.brand || "Zenith",
        image: p.image || "",
        images: p.image ? [p.image] : [],
        variants: [
          { name: "Option", options: ["Standard", "Premium"] }
        ],
        rating: p.rating || 0,
        numReviews: p.reviewCount || 0,
        isFeatured: p.isFeatured || false,
        isActive: p.isActive !== undefined ? p.isActive : true,
      }));

      const chunkSize = 500;
      for (let i = 0; i < docs.length; i += chunkSize) {
        const chunk = docs.slice(i, i + chunkSize);
        await Product.insertMany(chunk);
        console.log(`Inserted chunk ${i + 1} to ${Math.min(i + chunkSize, docs.length)} of ${docs.length}`);
      }
      console.log("✓ Products seeded successfully!");
    } else {
      console.log(`✓ Products already present (${existingCount} items). Skipping re-seed.`);
    }
  } else {
    console.log("⚠️ products.json not found in root.");
  }

  console.log("Seed finished!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
