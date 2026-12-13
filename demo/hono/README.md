# Event metadata demo

Build the local SDK from the repository root, then start the Hono app with Bun.

```sh
pnpm --dir packages/better-activity build
cd demo/hono
bun install
DEMO_MEMORY=1 bun run dev
```

Open [the playground](http://localhost:3000/demo). Choose **Zod** and save
a user event to see the normalized email and default role. Choose **ArkType**
and load the invalid example to see errors for the title and tags.

The page posts to `/demo/activity`. Success returns the saved record (201).
Invalid metadata returns field-level issues (422) without saving the event.
`POST /demo/seed` adds five events in one typed batch.

In-memory events disappear on restart. To persist events, configure
`DATABASE_URL` for a PostgreSQL database with the demo's Drizzle schema
and run `bun run dev` without `DEMO_MEMORY`.
