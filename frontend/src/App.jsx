// App.jsx
import { NavLink, Routes, Route } from "react-router";
import Dashboard from "./pages/Dashboard.jsx";
import Transactions from "./pages/Transactions.jsx";

const links = [
  ["/", "Dashboard"], ["/transactions", "Transactions"], ["/categories", "Categories"],
  ["/budgets", "Budgets"], ["/settings", "Settings"],
];

export default function App() {
  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900">
      <aside className="w-52 shrink-0 border-r bg-white p-4">
        <p className="mb-6 font-bold">Up Budget</p>
        <nav className="flex flex-col gap-1">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === "/"}
              className={({ isActive }) => `rounded px-2 py-1 ${isActive ? "bg-orange-100 font-medium" : "hover:bg-gray-100"}`}>
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/transactions" element={<Transactions />} />
          {/* Step 6 adds: /transactions/:id, /categories, /budgets, /settings */}
        </Routes>
      </main>
    </div>
  );
}