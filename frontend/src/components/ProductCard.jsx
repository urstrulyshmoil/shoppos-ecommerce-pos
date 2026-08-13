import { ArrowRight, ShoppingCart } from "lucide-react";
import { useNavigate } from "react-router-dom";

function ProductCard({ product }) {
  const navigate = useNavigate();

  const outOfStock =
    Number(product.stock_quantity) <= 0;

  return (
    <article
      onClick={() =>
        navigate(`/products/${product.id}`)
      }
      className="group bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer"
    >

      {/* IMAGE */}

      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">

        <img
          src={product.image_url}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute top-4 left-4">

          <span
            className={`px-3 py-1.5 rounded-full text-xs font-extrabold shadow-sm ${
              outOfStock
                ? "bg-red-600 text-white"
                : "bg-white text-slate-900"
            }`}
          >
            {outOfStock
              ? "OUT OF STOCK"
              : "IN STOCK"}
          </span>

        </div>

      </div>

      {/* CONTENT */}

      <div className="p-5">

        <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
          {product.category}
        </p>

        <h3 className="mt-2 text-xl font-black text-slate-950">
          {product.name}
        </h3>

        <div className="mt-5 flex items-end justify-between gap-3">

          <div>

            <p className="text-2xl font-black text-slate-950">
              ₹
              {Number(product.price).toLocaleString(
                "en-IN"
              )}
            </p>

            {!outOfStock && (
              <p className="mt-1 text-xs text-slate-400">
                {product.stock_quantity} available
              </p>
            )}

          </div>

        </div>

        {/* CLEAR BUTTON */}

        <button
          type="button"
          disabled={outOfStock}
          onClick={(event) => {
            event.stopPropagation();

            navigate(`/products/${product.id}`);
          }}
          className={`mt-5 w-full rounded-xl py-3.5 px-4 font-extrabold flex items-center justify-center gap-2 transition ${
            outOfStock
              ? "bg-slate-100 text-slate-400 cursor-not-allowed"
              : "bg-slate-950 text-white hover:bg-indigo-600"
          }`}
        >
          <ShoppingCart size={18} />

          {outOfStock
            ? "Currently Unavailable"
            : "View & Add to Cart"}

          {!outOfStock && (
            <ArrowRight size={17} />
          )}
        </button>

      </div>

    </article>
  );
}

export default ProductCard;