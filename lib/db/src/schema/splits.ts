import { pgTable, text, numeric, timestamp, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const billSplitsTable = pgTable("bill_splits", {
  id: uuid("id").primaryKey().defaultRandom(),
  creatorId: uuid("creator_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  totalAmount: numeric("total_amount", { precision: 15, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const splitParticipantsTable = pgTable("split_participants", {
  id: uuid("id").primaryKey().defaultRandom(),
  splitId: uuid("split_id").notNull().references(() => billSplitsTable.id, { onDelete: "cascade" }),
  userId: uuid("user_id").references(() => usersTable.id),
  name: text("name").notNull(),
  email: text("email").notNull(),
  shareAmount: numeric("share_amount", { precision: 15, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"), // pending | paid
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertBillSplitSchema = createInsertSchema(billSplitsTable).omit({ id: true, createdAt: true });
export type InsertBillSplit = z.infer<typeof insertBillSplitSchema>;
export type BillSplit = typeof billSplitsTable.$inferSelect;

export const insertSplitParticipantSchema = createInsertSchema(splitParticipantsTable).omit({ id: true, createdAt: true });
export type InsertSplitParticipant = z.infer<typeof insertSplitParticipantSchema>;
export type SplitParticipant = typeof splitParticipantsTable.$inferSelect;
