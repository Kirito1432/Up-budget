import { Router } from "express";
import { loadTransactions } from "../services/analysis.js";
import { monthRange } from "../lib/date.js";

const router = Router();
const PAGE_SIZE = 50;

router.get("/", async (req, res) => {
    const { month, q, accountId, categoryId, kind } = req.query;
    const page = Number(req.query.page ?? 1);
    const range = month ? monthRange(month) : {};

    let rows = await loadTransactions({
        from: range.start,
        to: range.end,
        where: {
            ...(accountId && { accountId }),
            ...(q && { OR: [{ description: { contains: q } }, { rawText: { contains: q } }, { message: { contains: q } }] }),
        },
    });
    if (categoryId) rows = rows.filter((t) => t.categoryId === categoryId || t.parentCategoryId === categoryId);
    if (kind) rows = rows.filter((t) => t.kind === kind);

    res.json({
        rows: rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
        total: rows.length,
        page,
        pageSize: PAGE_SIZE,
    });
});

router.get("/:id", async (req, res) => {
    const [tx] = await loadTransactions({ where: { id: req.params.id } });
    if (!tx) return res.status(404).json({ error: "Transaction not found" });
    res.json(tx);
});

export default router;