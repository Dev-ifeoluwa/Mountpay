import { pgTable, text, numeric, timestamp, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const transactionsTable = pgTable("transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  type: text("type").notNull(), // funding | transfer_sent | transfer_received | airtime
  amount: numeric("amount", { precision: 15, scale: 2 }).notNull(),
  status: text("status").notNull().default("success"), // success | failed | pending
  note: text("note"),
  senderId: uuid("sender_id").references(() => usersTable.id),
  receiverId: uuid("receiver_id").references(() => usersTable.id),
  senderName: text("sender_name"),
  receiverName: text("receiver_name"),
  phoneNumber: text("phone_number"),
  network: text("network"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTransactionSchema = createInsertSchema(transactionsTable).omit({ id: true, createdAt: true });
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactionsTable.$inferSelect;
