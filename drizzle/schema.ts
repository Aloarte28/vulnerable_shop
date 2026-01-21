import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean } from "drizzle-orm/mysql-core";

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
  /** Vulnerável a SQL Injection - senha armazenada em texto plano para fins educacionais */
  password: varchar("password", { length: 255 }),
  /** Perfil do utilizador - vulnerável a XSS DOM */
  bio: text("bio"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/** Tabela de produtos para o catálogo */
export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  stock: int("stock").notNull().default(0),
  category: varchar("category", { length: 100 }),
  image: varchar("image", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

/** Tabela de reviews/comentários - vulnerável a XSS Stored */
export const reviews = mysqlTable("reviews", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull(),
  userId: int("userId").notNull(),
  rating: int("rating").notNull(),
  /** Vulnerável a XSS Stored - sem sanitização */
  comment: text("comment"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;

/** Tabela de carrinho de compras */
export const cartItems = mysqlTable("cartItems", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  productId: int("productId").notNull(),
  quantity: int("quantity").notNull().default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CartItem = typeof cartItems.$inferSelect;
export type InsertCartItem = typeof cartItems.$inferInsert;

/** Tabela de encomendas */
export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  totalPrice: decimal("totalPrice", { precision: 10, scale: 2 }).notNull(),
  status: varchar("status", { length: 50 }).default("pending"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

/** Tabela de itens de encomenda */
export const orderItems = mysqlTable("orderItems", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull(),
  productId: int("productId").notNull(),
  quantity: int("quantity").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
});

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = typeof orderItems.$inferInsert;

/** Tabela de pontuação do utilizador - para gamificação */
export const userScores = mysqlTable("userScores", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  totalScore: int("totalScore").notNull().default(0),
  sqlInjectionScore: int("sqlInjectionScore").notNull().default(0),
  xssScore: int("xssScore").notNull().default(0),
  jsInjectionScore: int("jsInjectionScore").notNull().default(0),
  cspBypassScore: int("cspBypassScore").notNull().default(0),
  exploitsCompleted: int("exploitsCompleted").notNull().default(0),
  badgesEarned: int("badgesEarned").notNull().default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserScore = typeof userScores.$inferSelect;
export type InsertUserScore = typeof userScores.$inferInsert;

/** Tabela de badges/conquistas */
export const badges = mysqlTable("badges", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  badgeType: varchar("badgeType", { length: 100 }).notNull(),
  badgeName: varchar("badgeName", { length: 255 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 50 }),
  pointsAwarded: int("pointsAwarded").notNull().default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Badge = typeof badges.$inferSelect;
export type InsertBadge = typeof badges.$inferInsert;

/** Tabela de desafios */
export const challenges = mysqlTable("challenges", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  challengeType: varchar("challengeType", { length: 100 }).notNull(),
  challengeName: varchar("challengeName", { length: 255 }).notNull(),
  description: text("description"),
  difficulty: varchar("difficulty", { length: 50 }).default("medium"),
  pointsReward: int("pointsReward").notNull().default(0),
  completed: boolean("completed").default(false),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Challenge = typeof challenges.$inferSelect;
export type InsertChallenge = typeof challenges.$inferInsert;

/** Tabela de histórico de exploração */
export const exploitHistory = mysqlTable("exploitHistory", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  exploitType: varchar("exploitType", { length: 100 }).notNull(),
  exploitName: varchar("exploitName", { length: 255 }).notNull(),
  pointsEarned: int("pointsEarned").notNull().default(0),
  payload: text("payload"),
  successful: boolean("successful").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ExploitHistory = typeof exploitHistory.$inferSelect;
export type InsertExploitHistory = typeof exploitHistory.$inferInsert;

/** Tabela de logs de segurança - para registar tentativas de exploits */
export const securityLogs = mysqlTable("securityLogs", {
  id: int("id").autoincrement().primaryKey(),
  /** Tipo de vulnerabilidade detectada */
  type: varchar("type", { length: 100 }).notNull(),
  /** Descrição do evento */
  description: text("description"),
  /** Payload suspeito */
  payload: text("payload"),
  /** IP do cliente */
  ipAddress: varchar("ipAddress", { length: 45 }),
  /** Utilizador afetado */
  userId: int("userId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SecurityLog = typeof securityLogs.$inferSelect;
export type InsertSecurityLog = typeof securityLogs.$inferInsert;