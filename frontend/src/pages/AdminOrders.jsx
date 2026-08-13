import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  Mail,
  RefreshCw,
  Search,
  ShoppingBag,
  Store
} from "lucide-react";
import api from "../services/api";

const STATUS_OPTIONS = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED"
];

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/orders");

      setOrders(response.data.orders || []);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to load orders."
      );
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (
    orderId,
    status
  ) => {
    try {
      setUpdating(orderId);
      setError("");
      setMessage("");

      const response = await api.put(
        `/orders/${orderId}/status`,
        { status }
      );

      if (response.data.success) {
        setMessage(
          `Order #${orderId} updated to ${status}.`
        );

        await loadOrders();
      }
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to update order."
      );
    } finally {
      setUpdating(null);
    }
  };

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {

      const matchesSearch =
        !query ||
        String(order.id)
          .toLowerCase()
          .includes(query) ||
        (order.customer_name || "")
          .toLowerCase()
          .includes(query) ||
        (order.customer_email || "")
          .toLowerCase()
          .includes(query);

      const matchesSource =
        sourceFilter === "ALL" ||
        order.source === sourceFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        order.status === statusFilter;

      return (
        matchesSearch &&
        matchesSource &&
        matchesStatus
      );
    });
  }, [
    orders,
    search,
    sourceFilter,
    statusFilter
  ]);

  const pendingCount = orders.filter(
    (order) => order.status === "PENDING"
  ).length;

  const onlineCount = orders.filter(
    (order) => order.source === "ONLINE"
  ).length;

  const posCount = orders.filter(
    (order) => order.source === "POS"
  ).length;

  const revenue = orders.reduce(
    (sum, order) =>
      sum + Number(order.total || 0),
    0
  );

  const statusStyle = (status) => {

    const map = {
      PENDING:
        "bg-amber-50 text-amber-700 ring-amber-200",

      CONFIRMED:
        "bg-violet-50 text-violet-700 ring-violet-200",

      SHIPPED:
        "bg-sky-50 text-sky-700 ring-sky-200",

      DELIVERED:
        "bg-emerald-50 text-emerald-700 ring-emerald-200",

      CANCELLED:
        "bg-rose-50 text-rose-700 ring-rose-200"
    };

    return (
      map[status] ||
      "bg-slate-50 text-slate-600 ring-slate-200"
    );
  };

  return (
    <div className="min-h-screen bg-slate-50">

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">

        {/* HEADER */}

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-8">

          <div>
            <p className="text-sm font-semibold text-indigo-600">
              Order management
            </p>

            <h1 className="mt-1 text-3xl sm:text-4xl font-black tracking-tight">
              Orders
            </h1>

            <p className="mt-2 text-slate-500">
              Manage online and in-store orders from one place.
            </p>
          </div>

          <button
            onClick={loadOrders}
            className="btn btn-secondary self-start lg:self-auto"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

        </div>

        {/* ALERT */}

        {(error || message) && (
          <div
            className={`mb-6 px-4 py-3 rounded-2xl border ${
              error
                ? "bg-rose-50 text-rose-700 border-rose-200"
                : "bg-emerald-50 text-emerald-700 border-emerald-200"
            }`}
          >
            {error || message}
          </div>
        )}

        {/* STATS */}

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">

          <div className="bg-white rounded-2xl border border-slate-200 p-5 soft-shadow">
            <p className="text-sm text-slate-500">
              Total Orders
            </p>

            <p className="text-3xl font-black mt-2">
              {orders.length}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 soft-shadow">
            <p className="text-sm text-slate-500">
              Pending
            </p>

            <p className="text-3xl font-black mt-2 text-amber-600">
              {pendingCount}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 soft-shadow">
            <p className="text-sm text-slate-500">
              Online / POS
            </p>

            <p className="text-3xl font-black mt-2">
              {onlineCount}{" "}
              <span className="text-slate-300">
                /
              </span>{" "}
              {posCount}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 soft-shadow">
            <p className="text-sm text-slate-500">
              Revenue
            </p>

            <p className="text-2xl sm:text-3xl font-black mt-2">
              ₹
              {revenue.toLocaleString(
                "en-IN"
              )}
            </p>
          </div>

        </section>

        {/* FILTERS */}

        <section className="bg-white rounded-3xl border border-slate-200 soft-shadow p-5 sm:p-6 mb-6">

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

            <div className="relative">

              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search order, customer or email..."
                className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-3 bg-slate-50/50"
              />

            </div>

            <div className="relative">

              <ShoppingBag
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={sourceFilter}
                onChange={(event) =>
                  setSourceFilter(
                    event.target.value
                  )
                }
                className="w-full border border-slate-200 rounded-xl pl-10 pr-10 py-3 bg-slate-50/50 appearance-none"
              >
                <option value="ALL">
                  All sources
                </option>

                <option value="ONLINE">
                  Online
                </option>

                <option value="POS">
                  POS
                </option>
              </select>

              <ChevronDown
                size={16}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />

            </div>

            <div className="relative">

              <Store
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value
                  )
                }
                className="w-full border border-slate-200 rounded-xl pl-10 pr-10 py-3 bg-slate-50/50 appearance-none"
              >
                <option value="ALL">
                  All statuses
                </option>

                {STATUS_OPTIONS.map(
                  (status) => (
                    <option
                      key={status}
                      value={status}
                    >
                      {status}
                    </option>
                  )
                )}
              </select>

              <ChevronDown
                size={16}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />

            </div>

          </div>

        </section>

        {/* ORDERS */}

        <section className="bg-white rounded-3xl border border-slate-200 soft-shadow overflow-hidden">

          {loading ? (
            <div className="p-12 text-center">
              <div className="w-9 h-9 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mx-auto" />
              <p className="mt-4 text-sm text-slate-500">
                Loading orders...
              </p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                <ClipboardIconPlaceholder />
              </div>

              <h3 className="mt-4 font-bold">
                No matching orders
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Try changing your filters or search.
              </p>
            </div>
          ) : (

            <div className="divide-y divide-slate-100">

              {filteredOrders.map((order) => (

                <article
                  key={order.id}
                  className="p-5 sm:p-6"
                >

                  <div className="flex flex-col xl:flex-row xl:items-center gap-5">

                    {/* ORDER INFO */}

                    <div className="flex-1">

                      <div className="flex flex-wrap items-center gap-2">

                        <h3 className="text-lg font-black">
                          Order #{order.id}
                        </h3>

                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ring-1 ${
                            order.source ===
                            "POS"
                              ? "bg-slate-50 text-slate-600 ring-slate-200"
                              : "bg-sky-50 text-sky-700 ring-sky-200"
                          }`}
                        >
                          {order.source}
                        </span>

                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ring-1 ${statusStyle(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>

                      </div>

                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">

                        <div>
                          <p className="text-xs uppercase tracking-wider text-slate-400">
                            Customer
                          </p>

                          <p className="mt-1 font-semibold">
                            {order.customer_name ||
                              "Customer"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs uppercase tracking-wider text-slate-400">
                            Email
                          </p>

                          <p className="mt-1 text-sm text-slate-600 break-all inline-flex items-center gap-1.5">
                            <Mail size={14} />
                            {order.customer_email}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs uppercase tracking-wider text-slate-400">
                            Created
                          </p>

                          <p className="mt-1 font-medium">
                            {new Date(
                              order.created_at
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs uppercase tracking-wider text-slate-400">
                            Total
                          </p>

                          <p className="mt-1 text-xl font-black">
                            ₹
                            {Number(
                              order.total
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </p>
                        </div>

                      </div>

                    </div>

                    {/* STATUS */}

                    <div className="xl:w-60">

                      <p className="text-xs uppercase tracking-wider text-slate-400 mb-2">
                        Update status
                      </p>

                      <div className="relative">

                        <select
                          value={order.status}
                          disabled={
                            updating ===
                            order.id
                          }
                          onChange={(event) =>
                            updateStatus(
                              order.id,
                              event.target.value
                            )
                          }
                          className="w-full border border-slate-200 rounded-xl px-4 py-3 pr-10 bg-slate-50/50 font-semibold appearance-none disabled:opacity-50"
                        >
                          {STATUS_OPTIONS.map(
                            (status) => (
                              <option
                                key={status}
                                value={status}
                              >
                                {status}
                              </option>
                            )
                          )}
                        </select>

                        <ChevronDown
                          size={16}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                        />

                      </div>

                      {updating === order.id && (
                        <p className="text-xs text-slate-400 mt-2">
                          Updating order...
                        </p>
                      )}

                    </div>

                  </div>

                </article>

              ))}

            </div>
          )}

        </section>

      </main>

    </div>
  );
}

function ClipboardIconPlaceholder() {
  return (
    <span className="text-sm font-bold">
      —
    </span>
  );
}

export default AdminOrders;