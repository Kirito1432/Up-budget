import { prisma } from "../lib/prisma.js";
import { classify, netSpendCents, incomeCents } from "./classify.js";
import { monthRange, addMonths, today } from "../lib/date.js";

// Load + classify transactions between two local dates ("YYYY-MM-DD", inclusive)
export async function loadTransactions({ from, to, where = {} } = {}) {
    const dateFilter = from || to ? { localDate: { ...(from && { gte: from }), ...(to && { lte: to }) } } : {};
    const [txs, rules, categories] = await Promise.all([
        prisma.transaction.findMany({
            where: { ...where, ...dateFilter },
            include: { override: true, tags: true, account: { select: { displayName: true } } },
            orderBy: { createdAt: "desc" },
        }),
        prisma.merchantRule.findMany({ orderBy: [{ priority: "asc" }, { id: "asc" }] }),
        prisma.category.findMany(),
    ]);
    const categoriesById = new Map(categories.map((c) => [c.id, c]));
    return txs.map((t) => classify(t, rules, categoriesById));
}

export function loadMonth(month) {
    const { start, end } = monthRange(month);
    return loadTransactions({ from: start, to: end });
}

export function summarise(txs) {
    const income = incomeCents(txs);
    const spend = netSpendCents(txs);
    return {
        incomeCents: income,
        spendCents: spend,
        netCents: income - spend,
        savingsRate: income > 0 ? (income - spend) / income : null, // 0.25 = 25%
        count: txs.length,
    };
}

// [{ id, name, cents, children: [{ id, name, cents, count }] }], biggest first
export function spendingByCategory(txs) {
    const parents = new Map();
    for (const t of txs) {
        if (t.kind !== "spend" && t.kind !== "refund") continue;
        const pid = t.parentCategoryId ?? "uncategorised";
        if (!parents.has(pid)) {
            parents.set(pid, { id: pid, name: t.parentCategoryName ?? "Uncategorised", cents: 0, children: new Map() });
        }
        const parent = parents.get(pid);
        parent.cents -= t.amountCents;
        if (t.categoryId && t.categoryId !== pid) {
            const child = parent.children.get(t.categoryId) ?? { id: t.categoryId, name: t.categoryName, cents: 0, count: 0 };
            child.cents -= t.amountCents;
            child.count += 1;
            parent.children.set(t.categoryId, child);
        }
    }
    return [...parents.values()]
        .map((p) => ({ ...p, children: [...p.children.values()].sort((a, b) => b.cents - a.cents) }))
        .sort((a, b) => b.cents - a.cents);
}

// Income and spending per month for the last n months, oldest first
export async function getMonthlyTrend(endMonth, n = 12) {
    const startMonth = addMonths(endMonth, -(n - 1));
    const txs = await loadTransactions({ from: `${startMonth}-01`, to: monthRange(endMonth).end });
    return Array.from({ length: n }, (_, i) => {
        const month = addMonths(startMonth, i);
        const inMonth = txs.filter((t) => t.localDate.startsWith(month));
        return { month, incomeCents: incomeCents(inMonth), spendCents: netSpendCents(inMonth) };
    });
}

// Every active budget with spent, remaining, projected month-end and a status level
export async function getBudgetStatus(month) {
    const budgets = await prisma.budget.findMany({ where: { startMonth: { lte: month } } });
    if (!budgets.length) return [];

    const prev = addMonths(month, -1);
    const [txs, prevTxs, categories] = await Promise.all([loadMonth(month), loadMonth(prev), prisma.category.findMany()]);
    const names = new Map(categories.map((c) => [c.id, c.name]));
    const { days } = monthRange(month);
    const now = today();
    const dayOfMonth = now.startsWith(month) ? Number(now.slice(8, 10)) : days;

    const spentFor = (b, list) =>
        netSpendCents(list.filter((t) =>
            b.categoryId
                ? t.categoryId === b.categoryId || t.parentCategoryId === b.categoryId
                : t.tags.some((tg) => tg.tag === b.tag)));

    return budgets.map((b) => {
        const spent = spentFor(b, txs);
        let limit = b.monthlyLimitCents;
        if (b.rollover && prev >= b.startMonth) {
            limit += b.monthlyLimitCents - spentFor(b, prevTxs); // carry last month's leftover (or overspend)
        }
        const pct = limit > 0 ? spent / limit : 0;
        return {
            id: b.id,
            name: b.categoryId ? names.get(b.categoryId) ?? b.categoryId : `#${b.tag}`,
            limitCents: limit,
            spentCents: spent,
            remainingCents: limit - spent,
            projectedCents: Math.round((spent / dayOfMonth) * days),
            pct,
            level: pct >= 1 ? "over" : pct >= 0.8 ? "warning" : "ok",
        };
    });
}