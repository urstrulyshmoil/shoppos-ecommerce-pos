import { useEffect, useState } from "react";
import api from "../services/api";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const savedEmail =
      localStorage.getItem("customerEmail") || "";

    setEmail(savedEmail);

    if (savedEmail) {
      fetchOrders(savedEmail);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchOrders = async (customerEmail) => {
    try {
      const response = await api.get(
        `/orders/customer?email=${encodeURIComponent(
          customerEmail
        )}`
      );

      setOrders(response.data.orders || []);

    } catch (err) {
      console.error("MY ORDERS ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Failed to load your orders."
      );

    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        Loading your orders...
      </div>
    );
  }

  if (!email) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center">

          <h1 className="text-3xl font-bold mb-3">
            My Orders
          </h1>

          <p className="text-gray-500">
            Place an order first to see your orders here.
          </p>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">

        <div className="mb-8">

          <p className="text-sm text-gray-500">
            Order History
          </p>

          <h1 className="text-3xl sm:text-4xl font-bold mt-1">
            My Orders
          </h1>

          <p className="text-gray-500 mt-2">
            {email}
          </p>

        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3">
            {error}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center shadow-sm">
            <h2 className="text-xl font-bold mb-2">
              No orders found
            </h2>

            <p className="text-gray-500">
              Your online orders will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">

            {orders.map((order) => (

              <div
                key={order.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6"
              >

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                  <div>
                    <p className="text-sm text-gray-500">
                      Order
                    </p>

                    <h2 className="text-xl font-bold">
                      #{order.id}
                    </h2>
                  </div>

                  <div className="flex items-center gap-3">

                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        order.status === "DELIVERED"
                          ? "bg-green-100 text-green-700"
                          : order.status === "CANCELLED"
                          ? "bg-red-100 text-red-700"
                          : order.status === "SHIPPED"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {order.status}
                    </span>

                    <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-sm">
                      {order.source}
                    </span>

                  </div>

                </div>

                <div className="border-t border-gray-100 my-5"></div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                  <div>
                    <p className="text-sm text-gray-500">
                      Total
                    </p>

                    <p className="font-bold text-lg">
                      ₹
                      {Number(order.total).toLocaleString(
                        "en-IN"
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Subtotal
                    </p>

                    <p className="font-semibold">
                      ₹
                      {Number(order.subtotal).toLocaleString(
                        "en-IN"
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Date
                    </p>

                    <p className="font-semibold">
                      {new Date(
                        order.created_at
                      ).toLocaleDateString("en-IN")}
                    </p>
                  </div>

                </div>

              </div>

            ))}

          </div>
        )}

      </main>

    </div>
  );
}

export default MyOrders;