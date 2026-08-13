import { useState } from "react";
import {
  Menu,
  X,
  ShoppingCart,
  Store,
  LayoutDashboard,
  Package,
  Monitor,
  ClipboardList,
  LogOut
} from "lucide-react";
import {
  Link,
  useLocation,
  useNavigate
} from "react-router-dom";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin =
    location.pathname.startsWith("/admin");

  const adminUser = JSON.parse(
    localStorage.getItem("adminUser") || "null"
  );

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("adminUser");

    setMobileOpen(false);
    navigate("/admin/login");
  };

  const closeMobile = () => {
    setMobileOpen(false);
  };

  /*
  =====================================================
  ADMIN NAVBAR
  =====================================================
  */

  if (
    isAdmin &&
    location.pathname !== "/admin/login"
  ) {
    return (
      <header className="sticky top-0 z-50 bg-slate-950 text-white border-b border-white/10 shadow-lg">

        <div className="max-w-7xl mx-auto px-4 sm:px-6">

          <div className="h-16 flex items-center justify-between">

            {/* LOGO */}

            <Link
              to="/admin"
              className="flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-white text-slate-950 flex items-center justify-center">
                <Store size={19} />
              </div>

              <div>
                <div className="font-extrabold tracking-tight">
                  ShopPOS
                </div>

                <div className="text-[10px] uppercase tracking-[0.18em] text-slate-400">
                  Management
                </div>
              </div>
            </Link>

            {/* DESKTOP NAV */}

            <nav className="hidden md:flex items-center gap-1">

              <Link
                to="/admin"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  location.pathname === "/admin"
                    ? "bg-white/10 text-white"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <LayoutDashboard size={16} />
                  Dashboard
                </span>
              </Link>

              <Link
                to="/admin/products"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  location.pathname ===
                  "/admin/products"
                    ? "bg-white/10 text-white"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Package size={16} />
                  Products
                </span>
              </Link>

              <Link
                to="/admin/pos"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  location.pathname === "/admin/pos"
                    ? "bg-white/10 text-white"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Monitor size={16} />
                  POS
                </span>
              </Link>

              <Link
                to="/admin/orders"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  location.pathname ===
                  "/admin/orders"
                    ? "bg-white/10 text-white"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <ClipboardList size={16} />
                  Orders
                </span>
              </Link>

            </nav>

            {/* ADMIN ACCOUNT */}

            <div className="hidden md:flex items-center gap-3">

              <div className="text-right">
                <div className="text-sm font-semibold">
                  {adminUser?.name ||
                    "Store Owner"}
                </div>

                <div className="text-xs text-slate-400">
                  {adminUser?.storeName ||
                    "Store"}
                </div>
              </div>

              <button
                onClick={logout}
                className="w-9 h-9 rounded-xl border border-white/10 hover:bg-white/10 flex items-center justify-center transition"
                title="Logout"
              >
                <LogOut size={17} />
              </button>

            </div>

            {/* MOBILE MENU BUTTON */}

            <button
              className="md:hidden w-10 h-10 rounded-xl border border-white/10 flex items-center justify-center hover:bg-white/10 transition"
              onClick={() =>
                setMobileOpen(
                  !mobileOpen
                )
              }
              aria-label="Toggle menu"
            >
              {mobileOpen ? (
                <X size={20} />
              ) : (
                <Menu size={20} />
              )}
            </button>

          </div>

          {/* ADMIN MOBILE MENU */}

          {mobileOpen && (
            <div className="md:hidden pb-4 pt-2 border-t border-white/10">

              <div className="grid gap-1">

                <Link
                  to="/admin"
                  onClick={closeMobile}
                  className="px-4 py-3 rounded-xl hover:bg-white/10 transition"
                >
                  <span className="flex items-center gap-3">
                    <LayoutDashboard size={17} />
                    Dashboard
                  </span>
                </Link>

                <Link
                  to="/admin/products"
                  onClick={closeMobile}
                  className="px-4 py-3 rounded-xl hover:bg-white/10 transition"
                >
                  <span className="flex items-center gap-3">
                    <Package size={17} />
                    Products
                  </span>
                </Link>

                <Link
                  to="/admin/pos"
                  onClick={closeMobile}
                  className="px-4 py-3 rounded-xl hover:bg-white/10 transition"
                >
                  <span className="flex items-center gap-3">
                    <Monitor size={17} />
                    Point of Sale
                  </span>
                </Link>

                <Link
                  to="/admin/orders"
                  onClick={closeMobile}
                  className="px-4 py-3 rounded-xl hover:bg-white/10 transition"
                >
                  <span className="flex items-center gap-3">
                    <ClipboardList size={17} />
                    Orders
                  </span>
                </Link>

                <button
                  onClick={logout}
                  className="text-left px-4 py-3 rounded-xl hover:bg-white/10 transition text-red-300"
                >
                  <span className="flex items-center gap-3">
                    <LogOut size={17} />
                    Logout
                  </span>
                </button>

              </div>

            </div>
          )}

        </div>

      </header>
    );
  }

  /*
  =====================================================
  CUSTOMER NAVBAR
  =====================================================
  */

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-sm">

      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        <div className="h-16 flex items-center justify-between">

          {/* LOGO */}

          <Link
            to="/"
            className="flex items-center gap-3"
          >
            <div className="w-9 h-9 rounded-xl bg-slate-950 text-white flex items-center justify-center shadow-sm">
              <Store size={19} />
            </div>

            <div>
              <div className="font-extrabold tracking-tight text-slate-950">
                ShopPOS
              </div>

              <div className="text-[10px] uppercase tracking-[0.18em] text-slate-400">
                Storefront
              </div>
            </div>
          </Link>

          {/* DESKTOP CUSTOMER NAV */}

          <nav className="hidden md:flex items-center gap-1">

            <Link
              to="/"
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition ${
                location.pathname === "/"
                  ? "bg-slate-100 text-slate-950"
                  : "text-slate-600 hover:text-slate-950 hover:bg-slate-100"
              }`}
            >
              Home
            </Link>

            <Link
              to="/products"
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition ${
                location.pathname === "/products"
                  ? "bg-slate-100 text-slate-950"
                  : "text-slate-600 hover:text-slate-950 hover:bg-slate-100"
              }`}
            >
              Products
            </Link>

            <Link
              to="/orders"
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition ${
                location.pathname === "/orders"
                  ? "bg-slate-100 text-slate-950"
                  : "text-slate-600 hover:text-slate-950 hover:bg-slate-100"
              }`}
            >
              My Orders
            </Link>

            {/* CLEAR CART CTA */}

            <Link
              to="/cart"
              className="ml-3 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 hover:-translate-y-0.5 transition"
            >
              <ShoppingCart size={17} />
              View Cart
            </Link>

          </nav>

          {/* MOBILE MENU */}

          <button
            className="md:hidden w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition"
            onClick={() =>
              setMobileOpen(
                !mobileOpen
              )
            }
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <X size={20} />
            ) : (
              <Menu size={20} />
            )}
          </button>

        </div>

        {/* CUSTOMER MOBILE NAV */}

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 py-3">

            <div className="grid gap-1">

              <Link
                to="/"
                onClick={closeMobile}
                className="px-4 py-3 rounded-xl hover:bg-slate-100 transition font-semibold"
              >
                Home
              </Link>

              <Link
                to="/products"
                onClick={closeMobile}
                className="px-4 py-3 rounded-xl hover:bg-slate-100 transition font-semibold"
              >
                Products
              </Link>

              <Link
                to="/orders"
                onClick={closeMobile}
                className="px-4 py-3 rounded-xl hover:bg-slate-100 transition font-semibold"
              >
                My Orders
              </Link>

              {/* MOBILE CART CTA */}

              <Link
                to="/cart"
                onClick={closeMobile}
                className="mt-1 flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-indigo-600 text-white font-extrabold shadow-lg shadow-indigo-600/20"
              >
                <ShoppingCart size={18} />
                View Cart
              </Link>

            </div>

          </div>
        )}

      </div>

    </header>
  );
}

export default Navbar;