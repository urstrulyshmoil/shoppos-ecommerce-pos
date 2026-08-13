import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Cart() {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);

  useEffect(() => {
    const savedCart =
      JSON.parse(localStorage.getItem("cart")) || [];

    setCart(savedCart);
  }, []);

  const updateCart = (updatedCart) => {
    setCart(updatedCart);

    localStorage.setItem(
      "cart",
      JSON.stringify(updatedCart)
    );
  };

  const increaseQuantity = (item) => {
    if (item.quantity >= item.stock_quantity) {
      return;
    }

    const updatedCart = cart.map((cartItem) =>
      cartItem.id === item.id
        ? {
            ...cartItem,
            quantity: cartItem.quantity + 1
          }
        : cartItem
    );

    updateCart(updatedCart);
  };

  const decreaseQuantity = (item) => {
    if (item.quantity <= 1) {
      return;
    }

    const updatedCart = cart.map((cartItem) =>
      cartItem.id === item.id
        ? {
            ...cartItem,
            quantity: cartItem.quantity - 1
          }
        : cartItem
    );

    updateCart(updatedCart);
  };

  const removeItem = (id) => {
    const updatedCart = cart.filter(
      (item) => item.id !== id
    );

    updateCart(updatedCart);
  };

  const subtotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.price) * Number(item.quantity),
    0
  );

  const tax = 0;

  const total = subtotal + tax;

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center">

          <div className="text-6xl mb-5">
            🛒
          </div>

          <h1 className="text-3xl font-bold mb-3">
            Your Cart is Empty
          </h1>

          <p className="text-gray-500 mb-6">
            Add products to your cart to continue shopping.
          </p>

          <button
            onClick={() => navigate("/products")}
            className="px-7 py-3 bg-black text-white rounded-xl font-semibold hover:bg-gray-800"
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
            Shopping Cart
          </p>

          <h1 className="text-4xl font-bold mt-1">
            Your Cart
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ITEMS */}

          <div className="lg:col-span-2 space-y-4">

            {cart.map((item) => (

              <div
                key={item.id}
                className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm"
              >

                <div className="flex gap-5">

                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-28 h-28 object-cover rounded-xl bg-gray-100"
                  />

                  <div className="flex-1">

                    <p className="text-xs uppercase text-gray-400">
                      {item.category}
                    </p>

                    <h2 className="text-xl font-bold mt-1">
                      {item.name}
                    </h2>

                    <p className="font-semibold mt-2">
                      ₹
                      {Number(item.price).toLocaleString(
                        "en-IN"
                      )}
                    </p>

                    <div className="flex items-center justify-between mt-5">

                      <div className="flex items-center border rounded-lg overflow-hidden">

                        <button
                          onClick={() =>
                            decreaseQuantity(item)
                          }
                          className="w-9 h-9 hover:bg-gray-100"
                        >
                          −
                        </button>

                        <span className="w-10 text-center font-semibold">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() =>
                            increaseQuantity(item)
                          }
                          className="w-9 h-9 hover:bg-gray-100"
                        >
                          +
                        </button>

                      </div>

                      <button
                        onClick={() =>
                          removeItem(item.id)
                        }
                        className="text-sm text-red-500 hover:text-red-700"
                      >
                        Remove
                      </button>

                    </div>

                  </div>

                </div>

                <div className="border-t mt-5 pt-4 flex justify-between">
                  <span className="text-gray-500">
                    Item Total
                  </span>

                  <strong>
                    ₹
                    {(
                      Number(item.price) *
                      Number(item.quantity)
                    ).toLocaleString("en-IN")}
                  </strong>
                </div>

              </div>

            ))}

          </div>

          {/* SUMMARY */}

          <div>

            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">

              <h2 className="text-xl font-bold mb-6">
                Order Summary
              </h2>

              <div className="flex justify-between mb-4 text-gray-600">
                <span>Subtotal</span>
                <span>
                  ₹{subtotal.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex justify-between mb-4 text-gray-600">
                <span>Tax</span>
                <span>
                  ₹{tax.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="border-t pt-4 flex justify-between text-xl font-bold">
                <span>Total</span>
                <span>
                  ₹{total.toLocaleString("en-IN")}
                </span>
              </div>

              <button
                onClick={() => navigate("/checkout")}
                className="w-full mt-7 py-4 bg-black text-white rounded-xl font-semibold hover:bg-gray-800"
              >
                Proceed to Checkout
              </button>

              <button
                onClick={() => navigate("/products")}
                className="w-full mt-3 py-3 border rounded-xl font-semibold hover:bg-gray-50"
              >
                Continue Shopping
              </button>

            </div>

          </div>

        </div>

      </main>

    </div>
  );
}

export default Cart;