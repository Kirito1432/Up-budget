Whenever you change schema.prisma, run these two commands from backend/:

npm run db:migrate -- --name describe_your_change
npx prisma generate

1. db:migrate: (which runs prisma migrate dev) creates a new migration file in prisma/migrations/ and applies it to budget.db. Give it a short name that says what changed, like add_budget_notes.
2. prisma generate: rebuilds the client in generated/prisma so your code sees the new fields. In Prisma 7 the migrate command doesn't do this for you.

Some tips:
- If Prisma warns that data will be lost or asks to reset, it's about to wipe budget.db. Read the warning before saying yes. With synced Up data you can rebuild it using npm run sync:full, but manual category overrides would be lost.
- Commit the migration folder along with the schema change. Together they record the history of your database.
- To try out a schema idea without creating a migration, use npx prisma db push. It updates the database directly, so it's fine for experimenting but not for real changes.
- To reduce this to one command, you could change the script in package.json to "db:migrate": "prisma migrate dev && prisma generate".