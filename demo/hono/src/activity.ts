import { type } from "arktype";
import { z } from "zod";
import { memoryAdapter } from "better-activity/adapters/memory";
import { betterActivity, defineEntity } from "better-activity";
import { drizzleAdapter } from "better-activity/adapters/drizzle";
import { db } from "./db/client";
import { activity as activityTable } from "./db/schema";

export const inMemory = process.env.DEMO_MEMORY === "1";

export const activity = betterActivity({
  database: inMemory
    ? memoryAdapter({})
    : drizzleAdapter({
        db,
        table: activityTable,
        dialect: "postgres",
      }),
  entities: {
    user: defineEntity({
      actions: [
        "created",
        "updated",
        "deleted",
        "logged_in",
        "logged_out",
        "password_changed",
      ],
      metadata: z
        .object({
          email: z.email().toLowerCase(),
          role: z.enum(["admin", "member"]).default("member"),
          ip: z.string().optional(),
        })
        .optional(),
    }),
    post: defineEntity({
      actions: ["created", "updated", "published", "unpublished", "deleted"],
      metadata: type({
        title: "string > 0",
        "tags?": "string[]",
      }),
    }),
  },
});
