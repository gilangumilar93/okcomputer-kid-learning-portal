import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";
import { createConnection } from "mysql2/promise";
import { CURRICULUM } from "../server/queries/curriculum";
import { lessons } from "./schema";

async function seed() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required");
  const connection = await createConnection(url);
  try {
    const db = drizzle(connection);
    for (const { curriculumKey, ...contents } of CURRICULUM) {
      await db.insert(lessons).values({ curriculumKey, ...contents })
        .onDuplicateKeyUpdate({ set: contents });
    }
    console.log(`Seeded ${CURRICULUM.length} built-in lessons.`);
  } finally {
    await connection.end();
  }
}

seed().catch(() => {
  console.error("Curriculum seed failed. Check DATABASE_URL and apply the database schema first.");
  process.exitCode = 1;
});
