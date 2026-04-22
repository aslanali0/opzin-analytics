import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  User,
  Calendar,
  CreditCard,
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";
import type { Sale } from "../../types/sale";
import { salesApi } from "../../api/sales.api";

const PAGE_SIZE = 8;

interface SaleListProps {
  refreshKey?: number; // increments from outside trigger a refresh
}

const SaleList: React.FC<SaleListProps> = ({ refreshKey = 0 }) => {
  const navigate = useNavigate();
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchSales = async () => {
      setLoading(true);
      try {
        const data = await salesApi.getAllSales();
        setSales(data);
        setPage(1);
      } catch (error) {
        console.error("Error occurred while fetching sales:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSales();
  }, [refreshKey]);

  // Search Filter
  const filtered = sales.filter(
    (sale) =>
      sale.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.id?.toString().includes(searchTerm) ||
      sale.customerId?.toString().includes(searchTerm),
  );

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const handleSearch = (val: string) => {
    setSearchTerm(val);
    setPage(1);
  };

  if (loading)
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <div
          className="w-7 h-7 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: "#6366f1 transparent #6366f1 #6366f1" }}
        />
        <p className="text-xs text-slate-400">Loading data...</p>
      </div>
    );

  return (
    <div className="p-5">
      {/* Search + Counter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          {filtered.length} transactions
        </p>
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={14}
          />
          <input
            type="text"
            placeholder="Customer name, ID or transaction no..."
            className="pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl w-full sm:w-72 text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Row List */}
      <div className="space-y-2 min-h-[320px]">
        {paginated.length > 0 ? (
          paginated.map((sale) => (
            <div
              key={sale.id}
              onClick={() => navigate(`/sales/${sale.id}`)}
              className="group flex items-center justify-between bg-white border border-slate-100 rounded-xl px-4 py-3 hover:border-indigo-200 hover:bg-indigo-50 cursor-pointer transition-colors"
            >
              {/* Left Side */}
              <div className="flex items-center gap-3">
                <div
                  className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    background: "linear-gradient(135deg, #6366f1, #7c3aed)",
                  }}
                >
                  <ShoppingBag size={15} className="text-white" />
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-semibold text-slate-800">
                      #{sale.id}
                    </span>
                    {sale.processedBy && (
                      <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full">
                        {sale.processedBy}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <User size={11} />
                      {sale.customerName ||
                        `Customer #${sale.customerId}` ||
                        "Unknown"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={11} />
                      {sale.createdAt
                        ? new Date(sale.createdAt).toLocaleDateString("en-US", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "—"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Side */}
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="flex items-center gap-1 justify-end">
                    <CreditCard size={13} className="text-emerald-500" />
                    <span className="text-sm font-bold text-slate-800">
                      ${sale.totalAmount?.toLocaleString("en-US")}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-500 font-medium mt-0.5">
                    Completed
                  </p>
                </div>

                <div className="h-7 w-7 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center group-hover:bg-indigo-500 group-hover:border-indigo-500 transition-colors">
                  <ArrowUpRight
                    size={13}
                    className="text-slate-400 group-hover:text-white transition-colors"
                  />
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center">
              <ShoppingBag size={22} className="text-slate-300" />
            </div>
            <p className="text-sm text-slate-400">
              No sales found matching your search criteria.
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
          <p className="text-xs text-slate-400">
            Page{" "}
            <span className="font-semibold text-slate-600">{safePage}</span> of{" "}
            <span className="font-semibold text-slate-600">{totalPages}</span>
          </p>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="h-8 w-8 rounded-lg border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={15} className="text-slate-600" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(
                (p) =>
                  p === 1 || p === totalPages || Math.abs(p - safePage) <= 1,
              )
              .reduce<(number | "...")[]>((acc, p, idx, arr) => {
                if (idx > 0 && p - (arr[idx - 1] as number) > 1) {
                  acc.push("...");
                }
                acc.push(p);
                return acc;
              }, [])
              .map((p, idx) =>
                p === "..." ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="h-8 w-8 flex items-center justify-center text-xs text-slate-400"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setPage(p as number)}
                    className={`h-8 w-8 rounded-lg text-xs font-semibold transition-colors ${
                      safePage === p
                        ? "text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                    style={
                      safePage === p
                        ? {
                            background:
                              "linear-gradient(135deg, #6366f1, #7c3aed)",
                          }
                        : undefined
                    }
                  >
                    {p}
                  </button>
                ),
              )}

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="h-8 w-8 rounded-lg border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={15} className="text-slate-600" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SaleList;
