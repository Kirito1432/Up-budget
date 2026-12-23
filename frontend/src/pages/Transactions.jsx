import { useSearchParams } from "react-router";
import { useApi } from "../lib/useApi.js";
import { formatCents } from "../lib/money.js";

export default function Transactions() {
    const [params, setParams] = useSearchParams();
    const { data, loading, error } = useApi(`/transactions?${params}`);
    const { data: accounts } = useApi("/accounts");

    function applyFilters(e) {
        e.preventDefault();
        const next = new URLSearchParams();
        for (const [key, value] of new FormData(e.currentTarget)) if (value) next.set(key, value);
        setParams(next);
    }
    function goToPage(p) {
        const next = new URLSearchParams(params);
        next.set("page", p);
        setParams(next);
    }

    const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-semibold">Transactions</h1>

            <form onSubmit={applyFilters} className="flex flex-wrap gap-2">
                <input name="q" defaultValue={params.get("q") ?? ""} placeholder="Search merchant" className="rounded border px-3 py-2" />
                <input type="month" name="month" defaultValue={params.get("month") ?? ""} className="rounded border px-3 py-2" />
                <select name="accountId" defaultValue={params.get("accountId") ?? ""} className="rounded border px-3 py-2">
                    <option value="">All accounts</option>
                    {accounts?.map((a) => <option key={a.id} value={a.id}>{a.displayName}</option>)}
                </select>
                <button className="rounded bg-orange-500 px-4 py-2 text-white">Filter</button>
            </form>

            {error && <p className="text-red-600">{error}</p>}
            {loading && <p className="text-gray-500">Loading…</p>}

            {data && (
                <>
                    <p className="text-sm text-gray-500">{data.total} transactions</p>
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b text-left">
                                <th className="py-2">Date</th>
                                <th>Description</th>
                                <th>Category</th>
                                <th>Kind</th>
                                <th>Account</th>
                                <th className="text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.rows.map((t) => (
                                <tr key={t.id} className={`border-b ${t.transferAccountId ? "opacity-50" : ""}`}>
                                    <td className="py-2">{t.localDate}</td>
                                    <td>
                                        {t.description}
                                        {t.status === "HELD" && (
                                            <span className="ml-2 rounded bg-yellow-100 px-1 text-xs text-yellow-800">pending</span>
                                        )}
                                    </td>
                                    <td>{t.categoryName ?? "Uncategorised"}</td>
                                    <td>{t.kind}</td>
                                    <td>{t.account.displayName}</td>
                                    <td className={`text-right tabular-nums ${t.amountCents > 0 ? "text-green-600" : ""}`}>
                                        {formatCents(t.amountCents)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <nav className="flex items-center gap-4">
                        <button disabled={data.page <= 1} onClick={() => goToPage(data.page - 1)} className="disabled:opacity-30">← Previous</button>
                        <span>Page {data.page} of {pages}</span>
                        <button disabled={data.page >= pages} onClick={() => goToPage(data.page + 1)} className="disabled:opacity-30">Next →</button>
                    </nav>
                </>
            )}
        </div>
    );
}