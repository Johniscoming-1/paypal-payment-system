import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Payment records table storing all transactions
 */
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  /** Payment amount in USD */
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  /** Payment method: paypal or alipay */
  paymentMethod: mysqlEnum("paymentMethod", ["paypal", "alipay"]).notNull(),
  /** Payment status */
  status: mysqlEnum("status", ["pending", "completed", "failed", "cancelled"]).default("pending").notNull(),
  /** Payer name */
  payerName: text("payerName"),
  /** Payer email */
  payerEmail: varchar("payerEmail", { length: 320 }),
  /** External transaction ID from payment provider */
  transactionId: varchar("transactionId", { length: 255 }),
  /** Additional payment details (JSON) */
  paymentDetails: text("paymentDetails"),
  /** Payment creation timestamp */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  /** Payment completion/update timestamp */
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;
