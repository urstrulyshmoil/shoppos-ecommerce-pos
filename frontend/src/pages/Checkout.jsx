import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Checkout() {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedCart =
      JSON.parse(localStorage.getItem("cart")) || [];

    setCart(savedCart);
  }, []);

  const subtotal = cart.reduce(
    (total, item) =>
      total + Number(item.price) * Number(item.quantity),
    0
  );

  const tax = 0;
  const total = subtotal + tax;

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!customerName.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (!customerEmail.trim()) {
      setError("Please enter your email.");
      return;
    }

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/orders/online", {
        customerName,
        customerEmail,
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity
        }))
      });

      if (response.data.success) {
        // Save email so My Orders knows which orders to fetch
        localStorage.setItem(
          "customerEmail",
          customerEmail.trim()
        );

        // Clear cart
        localStorage.removeItem("cart");

        // Go to My Orders
        navigate("/orders");
      }

    } catch (err) {
      console.error("CHECKOUT ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Failed to place order."
      );

    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center">

          <div className="text-6xl mb-5">🛒</div>

          <h1 className="text-3xl font-bold mb-3">
            Your Cart is Empty
          </h1>

          <p className="text-gray-500 mb-6">
            Add products before checking out.
          </p>

          <button
            onClick={() => navigate("/products")}
            className="px-7 py-3 bg-black text-white rounded-xl font-semibold"
          >
            Browse Products
          </button>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">

        <div className="mb-8">
          <p className="text-sm text-gray-500">
            Secure Checkout
          </p>

          <h1 className="text-3xl sm:text-4xl font-bold mt-1">
            Checkout
          </h1>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          <div className="lg:col-span-2">

            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8"
            >

              <h2 className="text-xl font-bold mb-6">
                Customer Information
              </h2>

              <div className="space-y-5">

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Full Name
                  </label>

                  <input
                    type="text"
                    value={customerName}
                    onChange={(event) =>
                      setCustomerName(event.target.value)
                    }
                    placeholder="Enter your name"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-black"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Email Address
                  </label>

                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(event) =>
                      setCustomerEmail(event.target.value)
                    }
                    placeholder="you@example.com"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-black"
                  />
                </div>

              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-8 py-4 rounded-xl bg-black text-white font-semibold hover:bg-gray-800 disabled:opacity-50"
              >
                {loading
                  ? "Placing Order..."
                  : "Place Order"}
              </button>

            </form>

          </div>

          <div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">

              <h2 className="text-xl font-bold mb-6">
                Order Summary
              </h2>

              <div className="space-y-4">

                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between gap-4"
                  >
                    <div>
                      <p className="font-medium">
                        {item.name}
                      </p>

                      <p className="text-sm text-gray-500">
                        Qty: {item.quantity}
                      </p>
                    </div>

                    <p className="font-semibold">
                      ₹
                      {(
                        Number(item.price) *
                        Number(item.quantity)
                      ).toLocaleString("en-IN")}
                    </p>
                  </div>
                ))}

              </div>

              <div className="border-t mt-6 pt-5 space-y-3">

                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>
                    ₹{subtotal.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Tax</span>
                  <span>
                    ₹{tax.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="border-t pt-4 flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>

              </div>

            </div>

          </div>

        </div>

      </main>

    </div>
  );
}

export default Checkout;