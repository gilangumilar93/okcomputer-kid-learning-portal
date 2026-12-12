import "dotenv/config";
import { createConnection, type RowDataPacket } from "mysql2/promise";

async function upgrade() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required");

  const connection = await createConnection(url);
  try {
    const [tables] = await connection.query<RowDataPacket[]>(
      "SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'parent_lesson_attempts' LIMIT 1",
    );
    if (!tables.length) throw new Error("parent_lesson_attempts is missing; apply the base schema first");

    const [columns] = await connection.query<RowDataPacket[]>(
      "SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'parent_lesson_attempts' AND column_name = 'kid_id' LIMIT 1",
    );
    if (!columns.length) {
      await connection.query("ALTER TABLE parent_lesson_attempts ADD COLUMN kid_id BIGINT UNSIGNED NULL");
    }

    const [indexes] = await connection.query<RowDataPacket[]>(
      "SELECT 1 FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = 'parent_lesson_attempts' AND index_name = 'parent_kid_history_order' LIMIT 1",
    );
    if (!indexes.length) {
      await connection.query("CREATE INDEX parent_kid_history_order ON parent_lesson_attempts (parent_id, kid_id, completed_at, id)");
    }

    console.log("Child progress schema is ready. Run npm run db:seed with the same DATABASE_URL.");
  } finally {
    await connection.end();
  }
}

upgrade().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Child progress upgrade failed");
  process.exitCode = 1;
});
