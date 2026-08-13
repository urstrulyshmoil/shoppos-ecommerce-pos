import {
  ArrowRight,
  CheckCircle2,
  ShoppingBag,
  ShieldCheck,
  Zap
} from "lucide-react";
import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="page-enter">

      {/* HERO */}

      <section className="relative overflow-hidden bg-slate-950 text-white">

        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -left-20 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
          <div className="absolute top-40 right-0 w-96 h-96 bg-cyan-400/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-28 lg:py-36">

          <div className="max-w-4xl">

            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-slate-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Online + POS inventory synchronized
            </div>

            <h1 className="mt-8 text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[0.95]">
              Your store,
              <br />
              <span className="text-indigo-300">
                connected everywhere.
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-lg sm:text-xl leading-8 text-slate-300">
              Browse products online, place orders,
              and keep every physical and online sale
              synchronized with one live inventory.
            </p>

            {/* MAIN ACTIONS */}

            <div className="mt-10 flex flex-col sm:flex-row gap-4">

              {/* SHOP PRODUCTS */}

              <Link
                to="/products"
                className="group inline-flex items-center justify-center gap-3 rounded-2xl bg-white px-7 py-4 text-base font-extrabold text-slate-950 shadow-xl shadow-black/20 hover:bg-indigo-50 hover:-translate-y-0.5 transition"
              >
                <ShoppingBag
                  size={20}
                  className="text-indigo-600"
                />

                <span className="text-slate-950">
                  Shop Products
                </span>

                <ArrowRight
                  size={19}
                  className="text-indigo-600 transition-transform group-hover:translate-x-1"
                />
              </Link>

              {/* VIEW CART */}

              <Link
                to="/cart"
                className="group inline-flex items-center justify-center gap-3 rounded-2xl border-2 border-white/50 bg-slate-900 px-7 py-4 text-base font-extrabold text-white hover:bg-white hover:text-slate-950 hover:-translate-y-0.5 transition"
              >
                <ShoppingBag
                  size={19}
                  className="text-indigo-300 group-hover:text-indigo-600"
                />

                <span>
                  View Cart
                </span>
              </Link>

            </div>

            <p className="mt-5 text-sm text-slate-400">
              No account required to browse products.
            </p>

          </div>

        </div>

      </section>

      {/* FEATURES */}

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-20">

        <div className="max-w-2xl mb-10">

          <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-600">
            Built for modern retail
          </p>

          <h2 className="mt-3 text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
            Everything works from one source of truth.
          </h2>

          <p className="mt-4 text-slate-500 leading-7">
            The same inventory powers both the customer
            storefront and physical POS operations.
          </p>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

          <div className="rounded-3xl bg-white border border-slate-200 p-7 shadow-sm hover:shadow-lg transition">

            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Zap size={22} />
            </div>

            <h3 className="mt-6 text-xl font-black text-slate-950">
              Live Inventory
            </h3>

            <p className="mt-3 text-slate-500 leading-7">
              Online and in-store purchases update
              the same MySQL inventory instantly.
            </p>

          </div>

          <div className="rounded-3xl bg-white border border-slate-200 p-7 shadow-sm hover:shadow-lg transition">

            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck size={22} />
            </div>

            <h3 className="mt-6 text-xl font-black text-slate-950">
              Reliable Checkout
            </h3>

            <p className="mt-3 text-slate-500 leading-7">
              Orders and inventory changes are
              processed through backend transactions.
            </p>

          </div>

          <div className="rounded-3xl bg-white border border-slate-200 p-7 shadow-sm hover:shadow-lg transition">

            <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
              <CheckCircle2 size={22} />
            </div>

            <h3 className="mt-6 text-xl font-black text-slate-950">
              Order Tracking
            </h3>

            <p className="mt-3 text-slate-500 leading-7">
              Customers can follow their orders while
              admins manage fulfillment from one portal.
            </p>

          </div>

        </div>

      </section>

      {/* FINAL CTA */}

      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-16">

        <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">

          <div>
            <p className="text-indigo-300 font-bold">
              Ready to shop?
            </p>

            <h2 className="mt-2 text-3xl sm:text-4xl font-black">
              Explore the latest products.
            </h2>
          </div>

          {/* BROWSE PRODUCTS */}

          <Link
            to="/products"
            className="inline-flex items-center justify-center gap-3 rounded-2xl bg-white px-7 py-4 text-slate-950 font-extrabold shadow-lg hover:bg-indigo-50 hover:-translate-y-0.5 transition"
          >
            <ShoppingBag
              size={19}
              className="text-indigo-600"
            />

            <span className="text-slate-950">
              Browse Products
            </span>

            <ArrowRight
              size={19}
              className="text-indigo-600"
            />
          </Link>

        </div>

      </section>

    </div>
  );
}

export default Home;