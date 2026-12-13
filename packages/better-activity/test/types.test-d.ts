/**
 * Type-level tests. Run via `vitest --typecheck`. These tests don't execute;
 * `expectTypeOf` / `// @ts-expect-error` comments do the verification.
 */

import { type } from "arktype";
import { z } from "zod";
import { describe, expectTypeOf, it } from "vitest";
import { betterActivity } from "../src/better-activity";
import { memoryAdapter } from "../src/adapters/memory";
import type {
  ActionOf,
  EntityName,
  MetadataInputOf,
  MetadataOf,
} from "../src/types";

const activity = betterActivity({
  database: memoryAdapter({}),
  entities: {
    user: {
      actions: ["created", "updated", "deleted", "logged_in", "logged_out"],
      metadata: {} as { ip?: string; userAgent?: string },
    },
    project: {
      actions: ["created", "archived", "restored", "member_added"],
      metadata: {} as { source: string; teamId: string },
    },
  },
});

type Entities = typeof activity.$Infer.Entities;

describe("type inference", () => {
  it("entity names are extracted as a literal union", () => {
    expectTypeOf<EntityName<Entities>>().toEqualTypeOf<"user" | "project">();
  });

  it("actions are constrained per entity", () => {
    expectTypeOf<ActionOf<Entities, "user">>().toEqualTypeOf<
      "created" | "updated" | "deleted" | "logged_in" | "logged_out"
    >();
    expectTypeOf<ActionOf<Entities, "project">>().toEqualTypeOf<
      "created" | "archived" | "restored" | "member_added"
    >();
  });

  it("metadata types are extracted per entity", () => {
    expectTypeOf<MetadataOf<Entities, "user">>().toEqualTypeOf<{
      ip?: string;
      userAgent?: string;
    }>();
    expectTypeOf<MetadataOf<Entities, "project">>().toEqualTypeOf<{
      source: string;
      teamId: string;
    }>();
  });

  it("save() rejects unknown entity at the type level", () => {
    // @ts-expect-error – "ghost" is not in entities
    activity.save({ entity: "ghost", entityId: "x", action: "created" });
  });

  it("save() rejects unknown action for a known entity at the type level", () => {
    // @ts-expect-error – "archived" is not a user action
    activity.save({ entity: "user", entityId: "u1", action: "archived" });
  });

  it("save() accepts known entity + action", () => {
    activity.save({ entity: "user", entityId: "u1", action: "logged_in" });
    activity.save({
      entity: "project",
      entityId: "p1",
      action: "member_added",
    });
  });
});

it("infers schema inputs and transformed outputs per entity", () => {
  const order = { entity: "order", entityId: "1", action: "paid" } as const;
  const user = { entity: "user", entityId: "2", action: "joined" } as const;
  const activity = betterActivity({
    database: memoryAdapter({}),
    entities: {
      order: {
        actions: ["paid"],
        metadata: z.object({ amount: z.string().transform(Number) }),
      },
      user: {
        actions: ["joined"],
        metadata: type({ name: "string" }),
      },
      legacy: { actions: ["created"] },
    },
    beforeSave({ input }) {
      if (input.entity === "order")
        expectTypeOf(input.metadata.amount).toBeString();
    },
    afterSave({ record }) {
      if (record.entity === "order")
        expectTypeOf(record.metadata.amount).toBeNumber();
    },
  });
  type Registry = typeof activity.$Infer.Entities;
  expectTypeOf<MetadataInputOf<Registry, "order">>().toEqualTypeOf<{
    amount: string;
  }>();
  expectTypeOf<MetadataOf<Registry, "order">>().toEqualTypeOf<{
    amount: number;
  }>();
  expectTypeOf<MetadataOf<Registry, "legacy">>().toEqualTypeOf<
    Record<string, unknown>
  >();
  // @ts-expect-error metadata required
  activity.save(order);
  // @ts-expect-error input is a string before transformation
  activity.save({ ...order, metadata: { amount: 1 } });
  // @ts-expect-error ArkType requires a string
  activity.save({ ...user, metadata: { name: 1 } });
  // @ts-expect-error cannot mix metadata across entities
  activity.saveMany([{ ...user, metadata: { amount: "1" } }]);
  // @ts-expect-error null is not valid for this schema
  activity.save({ ...user, metadata: null });
});
