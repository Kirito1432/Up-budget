import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { currentMonth } from "../lib/date.js";
import { loadMonth, summarise, spendingByCategory, getMonthlyTrend, getBudgetStatus } from "../services/analysis.js";

const router = Router();

// GET /api/v1/dashboard?month=2026-09
router.get("/", async (req, res) => {
    const month = req.query.month ?? currentMonth();
    const [txs, trend, budgets, accounts] = await Promise.all([
        loadMonth(month),
        getMonthlyTrend(month, 12),
        getBudgetStatus(month),
        prisma.account.findMany({ orderBy: { displayName: "asc" } }),
    ]);
    res.json({
        month,
        summary: summarise(txs),
        categories: spendingByCategory(txs),
        budgets: budgets.sort((a, b) => b.pct - a.pct),
        trend,
        latest: txs.slice(0, 10),
        accounts,
    });
});

export default router;