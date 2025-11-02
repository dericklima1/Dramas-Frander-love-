import { drizzle } from "drizzle-orm/mysql2";
import { categories } from "./drizzle/schema.ts";

const db = drizzle(process.env.DATABASE_URL);

const defaultCategories = [
  { name: "Romance", slug: "romance", order: 1 },
  { name: "Ação", slug: "acao", order: 2 },
  { name: "Comédia", slug: "comedia", order: 3 },
  { name: "Drama", slug: "drama", order: 4 },
  { name: "Suspense", slug: "suspense", order: 5 },
  { name: "Aventura", slug: "aventura", order: 6 },
  { name: "Livros", slug: "livros", order: 7 },
  { name: "Filmes", slug: "filmes", order: 8 },
  { name: "Quentes", slug: "quentes", order: 9 },
];

async function seed() {
  console.log("Seeding categories...");
  
  for (const cat of defaultCategories) {
    try {
      await db.insert(categories).values(cat).onDuplicateKeyUpdate({ set: { name: cat.name } });
      console.log(`✓ ${cat.name}`);
    } catch (error) {
      console.log(`✗ ${cat.name} (already exists or error)`);
    }
  }
  
  console.log("Done!");
  process.exit(0);
}

seed();
