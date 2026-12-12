import {
  mysqlTable,
  varchar,
  timestamp,
  int,
  json,
  mysqlEnum,
  bigint,
  index,
  uniqueIndex,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  // Keep the existing column name so existing account rows survive the provider migration.
  firebaseUid: varchar("union_id", { length: 128 }).notNull().unique(),
  name: varchar("name", { length: 100 }),
  avatar: varchar("avatar", { length: 255 }),
  role: mysqlEnum("role", ["parent", "admin"]).default("parent").notNull(),
  lastSignInAt: timestamp("last_sign_in_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;

export const kids = mysqlTable("kids", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  parentId: int("parent_id").notNull(),
  name: varchar("name", { length: 20 }).notNull(),
  avatar: varchar("avatar", { length: 8 }).notNull(),
  color: varchar("color", { length: 64 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Kid = typeof kids.$inferSelect;

export const lessons = mysqlTable("lessons", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  curriculumKey: varchar("curriculum_key", { length: 64 }).unique(),
  subject: mysqlEnum("subject", ["math", "english", "science", "coding"]).notNull(),
  title: varchar("title", { length: 100 }).notNull(),
  subtitle: varchar("subtitle", { length: 200 }),
  emoji: varchar("emoji", { length: 8 }),
  sortOrder: int("sort_order").default(0),
  questions: json("questions").$type<LessonQuestion[]>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Lesson = typeof lessons.$inferSelect;

export type LessonQuestion = {
  prompt: string;
  spokenPrompt?: string;
  visual?: string;
  feedback?: string;
  options: string[];
  answer: number;
};

export const progress = mysqlTable("progress", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  kidId: int("kid_id").notNull(),
  lessonId: int("lesson_id").notNull(),
  correct: int("correct").default(0),
  total: int("total").default(0),
  durationSec: int("duration_sec").default(0),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
});

export type Progress = typeof progress.$inferSelect;

// Parent-owned lesson history; no child account or child profile is required.
export const parentLessonAttempts = mysqlTable("parent_lesson_attempts", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  parentId: bigint("parent_id", { mode: "number", unsigned: true }).notNull(),
  // Nullable for historical family progress recorded before child profiles were selected.
  kidId: bigint("kid_id", { mode: "number", unsigned: true }),
  lessonId: bigint("lesson_id", { mode: "number", unsigned: true }).notNull(),
  attemptId: varchar("attempt_id", { length: 36 }).notNull(),
  correct: int("correct").notNull(),
  total: int("total").notNull(),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("parent_attempt_unique").on(table.parentId, table.attemptId),
  index("parent_history_order").on(table.parentId, table.completedAt, table.id),
  index("parent_kid_history_order").on(table.parentId, table.kidId, table.completedAt, table.id),
]);

export const parentLearningSettings = mysqlTable("parent_learning_settings", {
  parentId: bigint("parent_id", { mode: "number", unsigned: true }).primaryKey(),
  mode: mysqlEnum("mode", ["guided", "free"]).notNull().default("guided"),
});
