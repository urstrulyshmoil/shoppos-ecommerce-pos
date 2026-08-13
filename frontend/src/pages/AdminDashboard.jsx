import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Boxes,
  ClipboardList,
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
  Wallet
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function AdminDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/admin/login");
      return;
    }

    const savedUser =
      JSON.parse(localStorage.getItem("adminUser") || "null");

    setUser(savedUser);

    loadDashboard();
  }, [navigate]);

  const loadDashboard = async () => {
    try {
      const [productsResponse, ordersResponse] =
        await Promise.all([
          api.get("/products"),
          api.get("/orders")
        ]);

      setProducts(productsResponse.data.products || []);
      setOrders(ordersResponse.data.orders || []);
    } catch (error) {
      console.error("DASHBOARD ERROR:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("adminUser");
        navigate("/admin/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const totalStock = useMemo(
    () =>
      products.reduce(
        (sum, product) =>
          sum + Number(product.stock_quantity || 0),
        0
      ),
    [products]
  );

  const pendingOrders = orders.filter(
    (order) => order.status === "PENDING"
  ).length;

  const onlineOrders = orders.filter(
    (order) => order.source === "ONLINE"
  ).length;

  const posOrders = orders.filter(
    (order) => order.source === "POS"
  ).length;

  const revenue = orders.reduce(
    (sum, order) =>
      sum +
      Number(order.total || 0),
    0
  );

  const lowStockProducts = products.filter(
    (product) =>
      Number(product.stock_quantity) > 0 &&
      Number(product.stock_quantity) <= 5
  );

  const outOfStockProducts = products.filter(
    (product) =>
      Number(product.stock_quantity) <= 0
  );

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.created_at) -
        new Date(a.created_at)
    )
    .slice(0, 5);

  const statusStyles = {
    PENDING: "bg-amber-50 text-amber-700 ring-amber-200",
    CONFIRMED: "bg-violet-50 text-violet-700 ring-violet-200",
    SHIPPED: "bg-sky-50 text-sky-700 ring-sky-200",
    DELIVERED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    CANCELLED: "bg-rose-50 text-rose-700 ring-rose-200"
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 rounded-full border-4 border-slate-200 border-t-slate-900 animate-spin mx-auto" />
          <p className="mt-4 text-sm text-slate-500">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">

        {/* PAGE HEADER */}

        <section className="mb-8">

          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">

            <div>
              <p className="text-sm font-semibold text-indigo-600">
                Store overview
              </p>

              <h1 className="mt-1 text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
                Good to see you, {user?.name || "Owner"}.
              </h1>

              <p className="mt-2 text-slate-500">
                Monitor inventory, sales and order activity
                from one place.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">

              <Link
                to="/admin/products"
                className="btn btn-secondary"
              >
                <Package size={17} />
                Manage Products
              </Link>

              <Link
                to="/admin/pos"
                className="btn btn-primary"
              >
                <ShoppingBag size={17} />
                Open POS
              </Link>

            </div>

          </div>

        </section>

        {/* QUICK INSIGHT */}

        <section className="mb-6">

          <div className="rounded-3xl bg-slate-950 text-white p-6 sm:p-7 overflow-hidden relative">

            <div className="absolute -right-20 -top-20 w-64 h-64 rounded-full bg-indigo-500/20 blur-3xl" />
            <div className="absolute -left-10 -bottom-20 w-56 h-56 rounded-full bg-sky-500/10 blur-3xl" />

            <div className="relative grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">

              <div className="lg:col-span-2">
                <div className="inline-flex items-center gap-2 text-sm text-slate-300">
                  <TrendingUp size={17} />
                  Business snapshot
                </div>

                <h2 className="mt-3 text-2xl sm:text-3xl font-black">
                  Your store is running from a single inventory source.
                </h2>

                <p className="mt-3 text-slate-400 max-w-2xl leading-7">
                  Online and in-store purchases update the same
                  product inventory, keeping stock consistent
                  across channels.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">

                <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                  <p className="text-xs uppercase tracking-wider text-slate-400">
                    Online
                  </p>
                  <p className="mt-2 text-2xl font-black">
                    {onlineOrders}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                  <p className="text-xs uppercase tracking-wider text-slate-400">
                    POS
                  </p>
                  <p className="mt-2 text-2xl font-black">
                    {posOrders}
                  </p>
                </div>

              </div>

            </div>

          </div>

        </section>

        {/* STATS */}

        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">

          <div className="bg-white rounded-2xl border border-slate-200 p-5 soft-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Products
                </p>

                <p className="mt-2 text-3xl font-black text-slate-950">
                  {products.length}
                </p>
              </div>

              <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Package size={20} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 soft-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Total Stock
                </p>

                <p className="mt-2 text-3xl font-black text-slate-950">
                  {totalStock}
                </p>
              </div>

              <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <Boxes size={20} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 soft-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Total Orders
                </p>

                <p className="mt-2 text-3xl font-black text-slate-950">
                  {orders.length}
                </p>
              </div>

              <div className="w-11 h-11 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                <ClipboardList size={20} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 soft-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Revenue
                </p>

                <p className="mt-2 text-2xl font-black text-slate-950">
                  ₹{revenue.toLocaleString("en-IN")}
                </p>
              </div>

              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Wallet size={20} />
              </div>
            </div>
          </div>

        </section>

        {/* ALERTS */}

        {(pendingOrders > 0 ||
          lowStockProducts.length > 0 ||
          outOfStockProducts.length > 0) && (

          <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <p className="text-sm font-semibold text-amber-700">
                Pending Orders
              </p>

              <p className="mt-2 text-3xl font-black text-amber-900">
                {pendingOrders}
              </p>

              <Link
                to="/admin/orders"
                className="inline-flex items-center gap-1 mt-3 text-sm font-semibold text-amber-700"
              >
                Review orders
                <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="rounded-2xl border border-orange-200 bg-orange-50 p-5">
              <p className="text-sm font-semibold text-orange-700">
                Low Stock
              </p>

              <p className="mt-2 text-3xl font-black text-orange-900">
                {lowStockProducts.length}
              </p>

              <Link
                to="/admin/products"
                className="inline-flex items-center gap-1 mt-3 text-sm font-semibold text-orange-700"
              >
                Review inventory
                <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
              <p className="text-sm font-semibold text-rose-700">
                Out of Stock
              </p>

              <p className="mt-2 text-3xl font-black text-rose-900">
                {outOfStockProducts.length}
              </p>

              <Link
                to="/admin/products"
                className="inline-flex items-center gap-1 mt-3 text-sm font-semibold text-rose-700"
              >
                Update products
                <ArrowUpRight size={15} />
              </Link>
            </div>

          </section>
        )}

        {/* LOWER GRID */}

        <section className="grid grid-cols-1 xl:grid-cols-5 gap-5">

          {/* RECENT ORDERS */}

          <div className="xl:col-span-3 bg-white rounded-2xl border border-slate-200 soft-shadow overflow-hidden">

            <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between">

              <div>
                <h2 className="font-bold text-lg">
                  Recent Orders
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Latest activity across online and POS.
                </p>
              </div>

              <Link
                to="/admin/orders"
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View all
              </Link>

            </div>

            <div className="divide-y divide-slate-100">

              {recentOrders.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  No orders yet.
                </div>
              ) : (
                recentOrders.map((order) => (

                  <div
                    key={order.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                  >

                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold">
                          #{order.id}
                        </p>

                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ring-1 ${
                            order.source === "POS"
                              ? "bg-slate-50 text-slate-600 ring-slate-200"
                              : "bg-sky-50 text-sky-700 ring-sky-200"
                          }`}
                        >
                          {order.source}
                        </span>
                      </div>

                      <p className="text-sm text-slate-500 mt-1">
                        {order.customer_name || "Customer"}
                      </p>
                    </div>

                    <div className="sm:text-right">

                      <p className="font-bold">
                        ₹
                        {Number(order.total).toLocaleString(
                          "en-IN"
                        )}
                      </p>

                      <span
                        className={`inline-flex mt-2 px-2.5 py-1 rounded-full text-xs font-bold ring-1 ${
                          statusStyles[order.status] ||
                          "bg-slate-50 text-slate-600 ring-slate-200"
                        }`}
                      >
                        {order.status}
                      </span>

                    </div>

                  </div>

                ))
              )}

            </div>

          </div>

          {/* QUICK ACTIONS */}

          <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 soft-shadow p-5 sm:p-6">

            <h2 className="font-bold text-lg">
              Quick Actions
            </h2>

            <p className="text-sm text-slate-500 mt-1 mb-5">
              Jump straight into daily operations.
            </p>

            <div className="space-y-3">

              <Link
                to="/admin/products"
                className="group flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:bg-slate-900 hover:text-white transition"
              >
                <div className="flex items-center gap-3">
                  <Package size={19} />
                  <div>
                    <p className="font-bold">
                      Manage Products
                    </p>
                    <p className="text-xs opacity-60">
                      Inventory and pricing
                    </p>
                  </div>
                </div>

                <ArrowUpRight size={18} />
              </Link>

              <Link
                to="/admin/pos"
                className="group flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:bg-slate-900 hover:text-white transition"
              >
                <div className="flex items-center gap-3">
                  <ShoppingBag size={19} />
                  <div>
                    <p className="font-bold">
                      Open Point of Sale
                    </p>
                    <p className="text-xs opacity-60">
                      Process in-store sales
                    </p>
                  </div>
                </div>

                <ArrowUpRight size={18} />
              </Link>

              <Link
                to="/admin/orders"
                className="group flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:bg-slate-900 hover:text-white transition"
              >
                <div className="flex items-center gap-3">
                  <ClipboardList size={19} />
                  <div>
                    <p className="font-bold">
                      Manage Orders
                    </p>
                    <p className="text-xs opacity-60">
                      Status and fulfillment
                    </p>
                  </div>
                </div>

                <ArrowUpRight size={18} />
              </Link>

            </div>

            <div className="mt-5 p-4 rounded-2xl bg-indigo-50 border border-indigo-100">
              <div className="flex items-start gap-3">
                <Users
                  size={18}
                  className="text-indigo-600 mt-0.5"
                />

                <div>
                  <p className="font-semibold text-indigo-900">
                    Store isolation active
                  </p>
                  <p className="text-xs text-indigo-700 mt-1 leading-5">
                    Authenticated requests are scoped to
                    your store account.
                  </p>
                </div>
              </div>
            </div>

          </div>

        </section>

      </main>

    </div>
  );
}

export default AdminDashboard;