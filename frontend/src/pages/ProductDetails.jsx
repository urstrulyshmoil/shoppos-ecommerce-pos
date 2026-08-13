import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);

      const response = await api.get("/products/store");

      const foundProduct = response.data.products.find(
        (item) => item.id === Number(id)
      );

      if (!foundProduct) {
        setError("Product not found");
        return;
      }

      setProduct(foundProduct);
    } catch (err) {
      console.error("PRODUCT DETAILS ERROR:", err);
      setError("Failed to load product");
    } finally {
      setLoading(false);
    }
  };

  const increaseQuantity = () => {
    if (quantity < product.stock_quantity) {
      setQuantity(quantity + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const addToCart = () => {
    const existingCart =
      JSON.parse(localStorage.getItem("cart")) || [];

    const existingProduct = existingCart.find(
      (item) => item.id === product.id
    );

    let updatedCart;

    if (existingProduct) {
      updatedCart = existingCart.map((item) =>
        item.id === product.id
          ? {
              ...item,
              quantity: Math.min(
                item.quantity + quantity,
                product.stock_quantity
              )
            }
          : item
      );
    } else {
      updatedCart = [
        ...existingCart,
        {
          id: product.id,
          name: product.name,
          category: product.category,
          price: Number(product.price),
          image_url: product.image_url,
          stock_quantity: product.stock_quantity,
          quantity
        }
      ];
    }

    localStorage.setItem(
      "cart",
      JSON.stringify(updatedCart)
    );

    navigate("/cart");
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-gray-200 border-t-black rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Loading product...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-3">
            {error || "Product not found"}
          </h2>

          <button
            onClick={() => navigate("/products")}
            className="px-6 py-3 bg-black text-white rounded-xl hover:bg-gray-800 transition"
          >
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  const isOutOfStock = product.stock_quantity <= 0;

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Main */}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">

        {/* Breadcrumb */}

        <div className="mb-8">

          <button
            onClick={() => navigate("/products")}
            className="text-sm text-gray-500 hover:text-black transition"
          >
            ← Back to Products
          </button>

        </div>

        {/* Product */}

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">

          <div className="grid grid-cols-1 lg:grid-cols-2">

            {/* Image */}

            <div className="bg-gray-100 min-h-[350px] sm:min-h-[450px] lg:min-h-[600px] flex items-center justify-center p-6 sm:p-10">

              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-full max-h-[600px] object-cover rounded-2xl"
              />

            </div>

            {/* Details */}

            <div className="p-6 sm:p-10 lg:p-14 flex flex-col justify-center">

              {/* Category */}

              <p className="text-sm uppercase tracking-[0.2em] text-gray-400 font-semibold mb-4">
                {product.category}
              </p>

              {/* Name */}

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-gray-900 leading-tight">
                {product.name}
              </h1>

              {/* Price */}

              <p className="text-3xl sm:text-4xl font-bold text-gray-900 mt-6">
                ₹{Number(product.price).toLocaleString("en-IN")}
              </p>

              {/* Description */}

              <div className="mt-8">

                <h3 className="font-semibold text-gray-900 mb-3">
                  Product Description
                </h3>

                <p className="text-gray-500 leading-7">
                  {product.description ||
                    "Premium quality product available from our store."}
                </p>

              </div>

              {/* Divider */}

              <div className="border-t border-gray-100 my-8"></div>

              {/* Stock */}

              <div className="mb-7">

                {isOutOfStock ? (
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-50 text-red-600 font-semibold text-sm">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    Out of Stock
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 text-green-700 font-semibold text-sm">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    In Stock — {product.stock_quantity} available
                  </div>
                )}

              </div>

              {/* Quantity */}

              {!isOutOfStock && (
                <div className="mb-7">

                  <p className="text-sm font-semibold text-gray-900 mb-3">
                    Quantity
                  </p>

                  <div className="flex items-center border border-gray-200 rounded-xl w-fit overflow-hidden">

                    <button
                      onClick={decreaseQuantity}
                      className="w-12 h-12 hover:bg-gray-100 transition text-xl"
                    >
                      −
                    </button>

                    <span className="w-14 text-center font-semibold">
                      {quantity}
                    </span>

                    <button
                      onClick={increaseQuantity}
                      className="w-12 h-12 hover:bg-gray-100 transition text-xl"
                    >
                      +
                    </button>

                  </div>

                </div>
              )}

              {/* Add Cart */}

              <button
                onClick={addToCart}
                disabled={isOutOfStock}
                className={`w-full py-4 rounded-xl font-semibold text-base transition ${
                  isOutOfStock
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-black text-white hover:bg-gray-800 active:scale-[0.99]"
                }`}
              >
                {isOutOfStock
                  ? "Currently Unavailable"
                  : "Add to Cart"}
              </button>

              {/* Trust information */}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">

                <div className="text-center p-4 rounded-xl bg-gray-50">
                  <p className="text-sm font-semibold">
                    Secure
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Checkout
                  </p>
                </div>

                <div className="text-center p-4 rounded-xl bg-gray-50">
                  <p className="text-sm font-semibold">
                    Live Stock
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Database synced
                  </p>
                </div>

                <div className="text-center p-4 rounded-xl bg-gray-50">
                  <p className="text-sm font-semibold">
                    Updates
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Email alerts
                  </p>
                </div>

              </div>

            </div>

          </div>

        </div>

      </main>

    </div>
  );
}

export default ProductDetails;