import { Hono } from "hono";
import {
  MetadataValidationError,
  UnknownActionError,
  UnknownEntityError,
} from "better-activity";
import { z } from "zod";
import { activity, inMemory } from "../activity";

const demo = new Hono();

const page = Bun.file(new URL("../playground.html", import.meta.url));
demo.get("/", async (c) =>
  c.html(
    (await page.text()).replace(
      "{{storage}}",
      inMemory ? "In memory" : "PostgreSQL",
    ),
  ),
);

demo.onError((error, c) => {
  if (error instanceof MetadataValidationError) {
    return c.json(
      {
        code: error.code,
        entity: error.entity,
        action: error.action,
        issues: error.issues.map(({ message, path }) => ({
          message,
          path: path?.map((part) =>
            typeof part === "object" ? part.key : part,
          ),
        })),
      },
      422,
    );
  }
  if (
    error instanceof UnknownActionError ||
    error instanceof UnknownEntityError
  ) {
    return c.json({ code: error.code, message: error.message }, 400);
  }
  throw error;
});

// Seed some activity events for testing
demo.post("/seed", async (c) => {
  await activity.saveMany([
    {
      entity: "user",
      entityId: "user_1",
      action: "created",
      actorId: "user_1",
      metadata: { email: "alice@example.com", role: "admin" },
    },
    {
      entity: "user",
      entityId: "user_1",
      action: "logged_in",
      actorId: "user_1",
      ip: "1.2.3.4",
    },
    {
      entity: "post",
      entityId: "post_1",
      action: "created",
      actorId: "user_1",
      metadata: { title: "Hello World", tags: ["intro"] },
    },
    {
      entity: "post",
      entityId: "post_1",
      action: "published",
      actorId: "user_1",
      metadata: { title: "Hello World", tags: ["intro"] },
    },
    {
      entity: "user",
      entityId: "user_2",
      action: "created",
      actorId: "user_1",
      metadata: { email: "Bob@example.com" },
    },
  ]);
  return c.json({ seeded: 5 });
});

// List all activity (optionally filter by entity/entityId/action)
demo.get("/activity", async (c) => {
  const { entity, entityId, action, actorId, limit } = c.req.query();
  const rows = await activity.list({
    entity: entity as never,
    entityId,
    action: action as never,
    actorId,
    limit: limit ? Number(limit) : 50,
  });
  return c.json(rows);
});

// Get activity for a specific user entity
demo.get("/activity/user/:id", async (c) => {
  const rows = await activity.list({
    entity: "user",
    entityId: c.req.param("id"),
  });
  return c.json(rows);
});

// Get activity for a specific post entity
demo.get("/activity/post/:id", async (c) => {
  const rows = await activity.list({
    entity: "post",
    entityId: c.req.param("id"),
  });
  return c.json(rows);
});

// Get all activity by an actor
demo.get("/activity/actor/:actorId", async (c) => {
  const rows = await activity.byActor({ actorId: c.req.param("actorId") });
  return c.json(rows);
});

// Count activity events
demo.get("/activity/count", async (c) => {
  const { entity, action } = c.req.query();
  const n = await activity.count({
    entity: entity as never,
    action: action as never,
  });
  return c.json({ count: n });
});

// Check the HTTP envelope here. The SDK validates the entity, action and
// metadata together, including transforms, exactly once at the write boundary.
const envelope = z.object({
  entity: z.string(),
  entityId: z.string().min(1),
  action: z.string(),
  actorId: z.string().optional(),
  metadata: z.unknown().optional(),
});

demo.post("/activity", async (c) => {
  const input = envelope.safeParse(await c.req.json().catch(() => null));
  if (!input.success) return c.json({ issues: input.error.issues }, 400);
  const record = await activity.save(
    input.data as typeof activity.$Infer.SaveInput,
  );
  return c.json(record, 201);
});

export default demo;
