// Tabelle richieste da Better Auth: i nomi dei campi li decide la libreria.
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

const data = (nome: string) => integer(nome, { mode: "timestamp_ms" });
const siNo = (nome: string) => integer(nome, { mode: "boolean" });
const diUtente = () =>
  text("user_id").notNull().references(() => user.id, { onDelete: "cascade" });
const date = { createdAt: data("created_at").notNull(), updatedAt: data("updated_at").notNull() };

export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: siNo("email_verified").notNull().default(false),
  image: text("image"),
  twoFactorEnabled: siNo("two_factor_enabled").default(false),
  ...date,
});

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  token: text("token").notNull().unique(),
  userId: diUtente(),
  expiresAt: data("expires_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  ...date,
});

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: diUtente(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: data("access_token_expires_at"),
  refreshTokenExpiresAt: data("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  ...date,
});

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: data("expires_at").notNull(),
  ...date,
});

export const twoFactor = sqliteTable("two_factor", {
  id: text("id").primaryKey(),
  secret: text("secret").notNull(),
  backupCodes: text("backup_codes").notNull(),
  userId: diUtente(),
  verified: siNo("verified").default(true),
  failedVerificationCount: integer("failed_verification_count").default(0),
  lockedUntil: data("locked_until"),
});

export const rateLimit = sqliteTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: integer("last_request").notNull(),
});
