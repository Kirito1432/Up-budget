//Route for frontend with transaction functionality

import { Router } from "express"
import { prisma } from "../lib/prisma.js"

const router = Router();
const PAGE_SIZE = 50;

// GET /api/v1/transactions?month=2026-09&q=woolworths&accountId=...&page=1

router.get("/", async (req, res) => {
    const { month, q, accountId } = req.query;
    const page = Number(req.query.page ?? 1)
    const where = {
        ...(month && { localDate: { startsWith: month } }),
        ...(accountId && { accountId }),
        ...(q && {
            OR: [{ description: { contains: q } }, { rawText: { contains: q } }, { message: { contains: q } }],
        }),
    };

    const [rows, total, categories] = await Promise.all([
        prisma.transaction.findMany({
            where,
            orderBy: { createdAt: "desc" },
            skip: (page - 1) * PAGE_SIZE,
            take: PAGE_SIZE,
            include: { account: { select: { displayName: true } } },
        }),
        prisma.transaction.count({ where }),
        prisma.category.findMany(),
    ]);

    const names = new Map(categories.map((c) => [c.id, c.name]));
    res.json({
        rows: rows.map((t) => ({ ...t, categoryName: names.get(t.upCategoryId) ?? null })),
        total,
        page,
        pageSize: PAGE_SIZE,
    });
});

export default router