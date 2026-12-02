import { pgTable, text, timestamp, boolean, integer } from "drizzle-orm/pg-core"

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  leadId: integer("leadId"),
  name: text("name").notNull(),
  username: text("username").unique(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified")
    .$defaultFn(() => false)
    .notNull(),
  image: text("image"),
  bio: text("bio"),
  role: text("role").notNull().default("user"),
  reputation: integer("reputation").notNull().default(0),
  subscriptionPlan: text("subscriptionPlan").notNull().default("free"),
  hasSubscription: boolean("hasSubscription").notNull().default(false),
  stripeCustomerId: text("stripeCustomerId"),
  stripeSubscriptionId: text("stripeSubscriptionId"),
  polarCustomerId: text("polarCustomerId"),
  polarSubscriptionId: text("polarSubscriptionId"),
  planExpiresAt: timestamp("planExpiresAt"),
  lastActiveAt: timestamp("lastActiveAt"),
  createdAt: timestamp("createdAt")
    .$defaultFn(() => new Date())
    .notNull(),
  updatedAt: timestamp("updatedAt")
    .$defaultFn(() => new Date())
    .notNull(),
})

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull(),
  updatedAt: timestamp("updatedAt").notNull(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
})

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull(),
  updatedAt: timestamp("updatedAt").notNull(),
})

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").$defaultFn(() => new Date()),
  updatedAt: timestamp("updatedAt").$defaultFn(() => new Date()),
})

export const communityDiscussion = pgTable("community_discussion", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull().default("general"),
  // "discussion" | "article" (mentor knowledge base)
  kind: text("kind").notNull().default("discussion"),
  pinned: boolean("pinned").notNull().default(false),
  solved: boolean("solved").notNull().default(false),
  views: integer("views").notNull().default(0),
  excerpt: text("excerpt"),
  coverImage: text("coverImage"),
  readingMinutes: integer("readingMinutes"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  createdAt: timestamp("createdAt")
    .$defaultFn(() => new Date())
    .notNull(),
  updatedAt: timestamp("updatedAt")
    .$defaultFn(() => new Date())
    .notNull(),
})

export const communityMessage = pgTable("community_message", {
  id: text("id").primaryKey(),
  discussionId: text("discussionId")
    .notNull()
    .references(() => communityDiscussion.id, { onDelete: "cascade" }),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  parentId: text("parentId"),
  content: text("content").notNull(),
  createdAt: timestamp("createdAt")
    .$defaultFn(() => new Date())
    .notNull(),
})

export const communityReaction = pgTable("community_reaction", {
  id: text("id").primaryKey(),
  // "discussion" | "message"
  targetType: text("targetType").notNull(),
  targetId: text("targetId").notNull(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  emoji: text("emoji").notNull(),
  createdAt: timestamp("createdAt")
    .$defaultFn(() => new Date())
    .notNull(),
})

// Access keys handed out by staff. Each one holds a paid seat until it is
// redeemed (then the account itself holds it) or revoked. See lib/access-keys.ts.
export const accessKey = pgTable("access_key", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  // "lite" | "pro" | "max"
  plan: text("plan").notNull(),
  // Subscription length once redeemed; 0 = no expiry.
  months: integer("months").notNull(),
  note: text("note"),
  createdBy: text("createdBy").references(() => user.id, { onDelete: "set null" }),
  createdAt: timestamp("createdAt")
    .$defaultFn(() => new Date())
    .notNull(),
  redeemedBy: text("redeemedBy").references(() => user.id, { onDelete: "set null" }),
  redeemedAt: timestamp("redeemedAt"),
  revokedAt: timestamp("revokedAt"),
})
