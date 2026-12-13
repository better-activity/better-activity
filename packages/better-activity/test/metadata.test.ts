import { type } from "arktype";
import { z } from "zod";
import { expect, expectTypeOf, it, vi } from "vitest";
import { betterActivity, defineEntity, MetadataValidationError } from "../src";
import { memoryAdapter } from "../src/adapters/memory";

const entities = {
  order: {
    actions: ["paid"],
    metadata: z.object({
      amount: z.string().transform(async (s) => Number(s)),
    }),
  },
  user: defineEntity({
    actions: ["joined"],
    metadata: type({ name: "string > 0" }),
  }),
  visit: {
    actions: ["seen"],
    metadata: z.object({ path: z.string() }).optional(),
  },
} as const;

const order = { entity: "order", entityId: "1", action: "paid" } as const;
const user = { entity: "user", entityId: "2", action: "joined" } as const;

it("stores transformed output and publishes it to subscribers", async () => {
  const activity = betterActivity({ database: memoryAdapter({}), entities });
  const listener = vi.fn();
  activity.subscribe(listener);
  const input = { ...order, metadata: { amount: "42" } };
  const saved = await activity.save(input);
  expectTypeOf(saved.metadata).toEqualTypeOf<{ amount: number }>();
  expect(saved.metadata).toEqual({ amount: 42 });
  expect(input.metadata.amount).toBe("42");
  expect(listener).toHaveBeenCalledWith(saved);
  expect(await activity.list({ entity: "order" })).toEqual([saved]);
  const records = await activity.saveMany([
    input,
    { ...user, metadata: { name: "Ada" } },
  ]);
  expect(records.map((r) => r.metadata)).toEqual([
    { amount: 42 },
    { name: "Ada" },
  ]);
  for (const record of records) {
    if (record.entity === "user")
      expectTypeOf(record.metadata.name).toBeString();
  }
});

it("rejects the entire batch with structured ArkType issues", async () => {
  const activity = betterActivity({
    database: memoryAdapter({}),
    entities,
    strict: false,
  });
  const listener = vi.fn();
  activity.subscribe(listener);
  const batch = activity.saveMany([
    { ...order, metadata: { amount: "1" } },
    { ...user, metadata: { name: "" } },
  ]);
  await expect(batch).rejects.toBeInstanceOf(MetadataValidationError);
  await expect(batch).rejects.toMatchObject({
    code: "INVALID_METADATA",
    entity: "user",
    action: "joined",
    issues: expect.objectContaining({
      0: expect.objectContaining({ message: expect.any(String) }),
    }),
  });
  expect(await activity.count()).toBe(0);
  expect(listener).not.toHaveBeenCalled();
});

it("validates hook edits and reports missing required input", async () => {
  const activity = betterActivity({ database: memoryAdapter({}), entities });
  await expect(activity.save(order as never)).rejects.toBeInstanceOf(
    MetadataValidationError,
  );
  activity.use(({ input }) => {
    if (input.entity === "user") input.metadata.name = "";
  });
  await expect(
    activity.save({ ...user, metadata: { name: "Ada" } }),
  ).rejects.toBeInstanceOf(MetadataValidationError);
});

it("honors optional schemas and transforms even in dry runs", async () => {
  const activity = betterActivity({
    database: memoryAdapter({}),
    entities,
    disabled: true,
  });
  const visit = await activity.save({
    entity: "visit",
    entityId: "1",
    action: "seen",
  });
  expect(visit.metadata).toBeNull();
  expect(
    (await activity.save({ ...order, metadata: { amount: "3" } })).metadata
      .amount,
  ).toBe(3);
  expect(await activity.count()).toBe(0);
});
