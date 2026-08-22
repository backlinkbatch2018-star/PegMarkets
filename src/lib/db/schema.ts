import { pgTable, text, timestamp, integer, jsonb, boolean, index, uniqueIndex } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(), // Clerk user id
  email: text("email"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const subscriptions = pgTable("subscriptions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  plan: text("plan").notNull().$type<"free" | "pro" | "desk">().default("free"),
  status: text("status").notNull().default("active"),
  provider: text("provider"), // e.g. stripe
  providerCustomerId: text("provider_customer_id"),
  providerSubscriptionId: text("provider_subscription_id"),
  currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [uniqueIndex("subscriptions_user_idx").on(t.userId)]);

export const analyses = pgTable("analyses", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
  symbol: text("symbol").notNull(),
  name: text("name"),
  horizon: text("horizon").notNull().default("swing"),
  pegScore: integer("peg_score").notNull(),
  band: text("band").notNull(),
  regime: text("regime"),
  price: text("price"),
  snapshot: jsonb("snapshot").notNull(), // AnalysisSnapshot
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("analyses_user_idx").on(t.userId, t.createdAt), index("analyses_symbol_idx").on(t.symbol)]);

export const sharedAnalyses = pgTable("shared_analyses", {
  id: text("id").primaryKey(), // public share id (unguessable)
  analysisId: text("analysis_id"),
  symbol: text("symbol").notNull(),
  snapshot: jsonb("snapshot").notNull(), // public subset only
  views: integer("views").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const watchlists = pgTable("watchlists", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull().default("Watchlist"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("watchlists_user_idx").on(t.userId)]);

export const watchlistItems = pgTable("watchlist_items", {
  id: text("id").primaryKey(),
  watchlistId: text("watchlist_id").notNull().references(() => watchlists.id, { onDelete: "cascade" }),
  symbol: text("symbol").notNull(),
  addedAt: timestamp("added_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [uniqueIndex("watchlist_items_unique").on(t.watchlistId, t.symbol)]);

export const usageRecords = pgTable("usage_records", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  subjectKey: text("subject_key").notNull(), // anon:<id> or user:<clerkId>
  kind: text("kind").notNull().default("analysis"),
  symbol: text("symbol"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("usage_subject_idx").on(t.subjectKey, t.createdAt)]);

export const alerts = pgTable("alerts", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  symbol: text("symbol").notNull(),
  type: text("type").notNull().$type<"score_enters_strong" | "score_below_mixed" | "price_crosses_50d" | "rs_changes" | "regime_changes">(),
  active: boolean("active").notNull().default(true),
  lastState: text("last_state"),
  lastCheckedAt: timestamp("last_checked_at", { withTimezone: true }),
  lastTriggeredAt: timestamp("last_triggered_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("alerts_user_idx").on(t.userId)]);

export type AlertType = NonNullable<typeof alerts.$inferInsert.type>;
