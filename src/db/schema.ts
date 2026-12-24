import { boolean, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

/** Messages sent from the Mail window. The recipient and subject are fixed, so only the body is stored. */
export const messages = pgTable("messages", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  body: text("body").notNull(),
  replyTo: text("reply_to"),
  delivered: boolean("delivered").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
