import { useEffect, useMemo, useState } from "react";
import {
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  RotateCcw
} from "lucide-react";
import api from "../services/api";

function AdminPOS() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);

      const response = await api.get("/products");

      setProducts(response.data.products || []);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product) => {
    if (Number(product.stock_quantity) <= 0) {
      return;
    }

    setError("");
    setMessage("");

    const existing = cart.find(
      (item) => item.id === product.id
    );

    if (existing) {
      if (
        existing.quantity >=
        Number(product.stock_quantity)
      ) {
        return;
      }

      setCart((current) =>
        current.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: item.quantity + 1
              }
            : item
        )
      );

      return;
    }

    setCart((current) => [
      ...current,
      {
        ...product,
        quantity: 1
      }
    ]);
  };

  const updateQuantity = (id, quantity) => {
    if (quantity < 1) return;

    setCart((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: Math.min(
                quantity,
                Number(item.stock_quantity)
              )
            }
          : item
      )
    );
  };

  const removeFromCart = (id) => {
    setCart((current) =>
      current.filter((item) => item.id !== id)
    );
  };

  const clearBill = () => {
    setCart([]);
    setMessage("");
    setError("");
  };

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) =>
          sum +
          Number(item.price) *
            Number(item.quantity),
        0
      ),
    [cart]
  );

  const tax = 0;
  const total = subtotal + tax;

  const filteredProducts = products.filter(
    (product) => {
      const query = search.toLowerCase().trim();

      return (
        product.name
          .toLowerCase()
          .includes(query) ||
        product.category
          .toLowerCase()
          .includes(query)
      );
    }
  );

  const completePurchase = async () => {
    if (cart.length === 0) {
      setError("Add at least one product to the bill.");
      return;
    }

    try {
      setCheckoutLoading(true);
      setMessage("");
      setError("");

      const response = await api.post(
        "/orders/pos",
        {
          customerName: "Walk-in Customer",
          customerEmail: "walkin@store.local",
          items: cart.map((item) => ({
            productId: item.id,
            quantity: item.quantity
          }))
        }
      );

      if (response.data.success) {

        setMessage(
          `Sale completed successfully · Order #${response.data.order.id}`
        );

        setCart([]);

        await loadProducts();
      }

    } catch (err) {
      console.error("POS ERROR:", err);

      setError(
        err.response?.data?.message ||
          "POS checkout failed."
      );
    } finally {
      setCheckoutLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">

      <main className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">

        {/* HEADER */}

        <section className="mb-7">

          <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-5">

            <div>
              <p className="text-sm font-semibold text-indigo-600">
                In-store sales
              </p>

              <h1 className="mt-1 text-3xl sm:text-4xl font-black tracking-tight">
                Point of Sale
              </h1>

              <p className="mt-2 text-slate-500">
                Select products, build a bill and complete
                the purchase.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <ShoppingCart size={17} />
              {cart.length} line items
            </div>

          </div>

        </section>

        {/* ALERT */}

        {(message || error) && (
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

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

          {/* PRODUCT PANEL */}

          <section className="xl:col-span-8">

            <div className="bg-white rounded-3xl border border-slate-200 soft-shadow overflow-hidden">

              <div className="p-5 sm:p-6 border-b border-slate-100">

                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                    placeholder="Search products by name or category..."
                    className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-3 bg-slate-50/50"
                  />
                </div>

              </div>

              <div className="p-5 sm:p-6">

                {loading ? (
                  <div className="py-16 text-center text-slate-500">
                    Loading products...
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div className="py-16 text-center">
                    <p className="font-semibold">
                      No matching products.
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      Try a different search term.
                    </p>
                  </div>
                ) : (

                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">

                    {filteredProducts.map(
                      (product) => {

                        const stock =
                          Number(
                            product.stock_quantity
                          );

                        const outOfStock =
                          stock <= 0;

                        const inCart =
                          cart.find(
                            (item) =>
                              item.id ===
                              product.id
                          )?.quantity || 0;

                        return (
                          <button
                            key={product.id}
                            type="button"
                            disabled={
                              outOfStock
                            }
                            onClick={() =>
                              addToCart(product)
                            }
                            className={`text-left bg-slate-50 rounded-2xl border overflow-hidden transition ${
                              outOfStock
                                ? "opacity-60 cursor-not-allowed border-slate-200"
                                : "border-slate-200 hover:border-slate-300 hover:shadow-lg hover:-translate-y-0.5"
                            }`}
                          >

                            <div className="relative aspect-[4/3] bg-slate-100">

                              <img
                                src={
                                  product.image_url
                                }
                                alt={
                                  product.name
                                }
                                className="w-full h-full object-cover"
                              />

                              {inCart > 0 && (
                                <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-950 text-white flex items-center justify-center text-xs font-black">
                                  {inCart}
                                </div>
                              )}

                            </div>

                            <div className="p-4">

                              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                {product.category}
                              </p>

                              <p className="mt-1 font-bold">
                                {product.name}
                              </p>

                              <div className="flex items-end justify-between gap-3 mt-3">

                                <div>
                                  <p className="text-lg font-black">
                                    ₹
                                    {Number(
                                      product.price
                                    ).toLocaleString(
                                      "en-IN"
                                    )}
                                  </p>

                                  <p
                                    className={`text-xs mt-1 font-semibold ${
                                      outOfStock
                                        ? "text-rose-600"
                                        : "text-emerald-600"
                                    }`}
                                  >
                                    {outOfStock
                                      ? "Out of stock"
                                      : `${stock} available`}
                                  </p>
                                </div>

                                <span className="text-xs font-bold text-slate-500">
                                  {outOfStock
                                    ? "Unavailable"
                                    : "Add"}
                                </span>

                              </div>

                            </div>

                          </button>
                        );
                      }
                    )}

                  </div>
                )}

              </div>

            </div>

          </section>

          {/* BILL */}

          <aside className="xl:col-span-4">

            <div className="bg-slate-950 text-white rounded-3xl shadow-xl overflow-hidden sticky top-24">

              <div className="p-6 border-b border-white/10 flex items-center justify-between">

                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                    Current sale
                  </p>

                  <h2 className="mt-1 text-2xl font-black">
                    Bill
                  </h2>
                </div>

                {cart.length > 0 && (
                  <button
                    onClick={clearBill}
                    className="w-9 h-9 rounded-xl border border-white/10 flex items-center justify-center hover:bg-white/10"
                    title="Clear bill"
                  >
                    <RotateCcw size={16} />
                  </button>
                )}

              </div>

              <div className="max-h-[420px] overflow-y-auto p-5 space-y-3">

                {cart.length === 0 ? (
                  <div className="py-14 text-center">

                    <div className="w-12 h-12 rounded-2xl bg-white/10 mx-auto flex items-center justify-center">
                      <ShoppingCart size={20} />
                    </div>

                    <p className="mt-4 font-semibold">
                      Bill is empty
                    </p>

                    <p className="text-sm text-slate-400 mt-1">
                      Select products from the left.
                    </p>

                  </div>
                ) : (

                  cart.map((item) => (

                    <div
                      key={item.id}
                      className="rounded-2xl bg-white/5 border border-white/10 p-4"
                    >

                      <div className="flex items-start justify-between gap-3">

                        <div>
                          <p className="font-bold">
                            {item.name}
                          </p>

                          <p className="text-xs text-slate-400 mt-1">
                            ₹
                            {Number(
                              item.price
                            ).toLocaleString(
                              "en-IN"
                            )}{" "}
                            each
                          </p>
                        </div>

                        <button
                          onClick={() =>
                            removeFromCart(
                              item.id
                            )
                          }
                          className="text-slate-400 hover:text-rose-300"
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>

                      <div className="flex items-center justify-between mt-4">

                        <div className="flex items-center border border-white/10 rounded-xl overflow-hidden">

                          <button
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.quantity - 1
                              )
                            }
                            className="w-9 h-9 hover:bg-white/10"
                          >
                            <Minus
                              size={15}
                              className="mx-auto"
                            />
                          </button>

                          <span className="w-10 text-center text-sm font-bold">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.quantity + 1
                              )
                            }
                            className="w-9 h-9 hover:bg-white/10"
                          >
                            <Plus
                              size={15}
                              className="mx-auto"
                            />
                          </button>

                        </div>

                        <p className="font-black">
                          ₹
                          {(
                            Number(
                              item.price
                            ) *
                            Number(
                              item.quantity
                            )
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </p>

                      </div>

                    </div>

                  ))
                )}

              </div>

              <div className="border-t border-white/10 p-6">

                <div className="flex justify-between text-slate-400">
                  <span>Subtotal</span>
                  <span>
                    ₹
                    {subtotal.toLocaleString(
                      "en-IN"
                    )}
                  </span>
                </div>

                <div className="flex justify-between text-slate-400 mt-3">
                  <span>Tax</span>
                  <span>
                    ₹{tax.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="border-t border-white/10 mt-4 pt-4 flex justify-between">

                  <span className="text-lg font-bold">
                    Total
                  </span>

                  <span className="text-2xl font-black">
                    ₹
                    {total.toLocaleString(
                      "en-IN"
                    )}
                  </span>

                </div>

                <button
                  onClick={completePurchase}
                  disabled={
                    cart.length === 0 ||
                    checkoutLoading
                  }
                  className="w-full mt-5 py-4 rounded-xl bg-white text-slate-950 font-black hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  {checkoutLoading
                    ? "Processing..."
                    : "Complete Purchase"}
                </button>

                <p className="text-center text-xs text-slate-500 mt-3">
                  Inventory is updated from the shared database.
                </p>

              </div>

            </div>

          </aside>

        </div>

      </main>

    </div>
  );
}

export default AdminPOS;