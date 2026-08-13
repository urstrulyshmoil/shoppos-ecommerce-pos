import { useEffect, useMemo, useState } from "react";
import {
  Edit3,
  Image as ImageIcon,
  PackagePlus,
  Search,
  Trash2,
  X
} from "lucide-react";
import api from "../services/api";

const emptyForm = {
  name: "",
  category: "",
  price: "",
  stockQuantity: "",
  description: "",
  imageUrl: ""
};

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return products;

    return products.filter((product) =>
      `${product.name} ${product.category}`
        .toLowerCase()
        .includes(query)
    );
  }, [products, search]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
  };

  const startEdit = (product) => {
    setEditingId(product.id);

    setForm({
      name: product.name,
      category: product.category,
      price: product.price,
      stockQuantity: product.stock_quantity,
      description: product.description || "",
      imageUrl: product.image_url || ""
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (
      !form.name.trim() ||
      !form.category.trim() ||
      form.price === "" ||
      form.stockQuantity === ""
    ) {
      setError(
        "Name, category, price and stock are required."
      );
      return;
    }

    if (
      Number(form.price) < 0 ||
      Number(form.stockQuantity) < 0
    ) {
      setError(
        "Price and stock cannot be negative."
      );
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        category: form.category.trim(),
        price: Number(form.price),
        stockQuantity: Number(form.stockQuantity),
        description:
          form.description.trim(),
        imageUrl: form.imageUrl.trim(),
        isActive: true
      };

      if (editingId) {
        await api.put(
          `/products/${editingId}`,
          payload
        );

        setMessage(
          "Product updated successfully."
        );
      } else {
        await api.post(
          "/products",
          payload
        );

        setMessage(
          "Product created successfully."
        );
      }

      resetForm();
      await loadProducts();

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Delete this product?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await api.delete(`/products/${id}`);

      setMessage(
        "Product deleted successfully."
      );

      await loadProducts();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to delete product."
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">

        {/* HEADER */}

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-8">

          <div>
            <p className="text-sm font-semibold text-indigo-600">
              Inventory management
            </p>

            <h1 className="mt-1 text-3xl sm:text-4xl font-black tracking-tight">
              Products
            </h1>

            <p className="mt-2 text-slate-500">
              Manage pricing, inventory and product information.
            </p>
          </div>

          <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white border border-slate-200 soft-shadow">
            <PackagePlus size={18} className="text-indigo-600" />
            <span className="font-bold">
              {products.length}
            </span>
            <span className="text-sm text-slate-500">
              total products
            </span>
          </div>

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

        {/* FORM */}

        <section className="bg-white rounded-3xl border border-slate-200 soft-shadow overflow-hidden mb-8">

          <div className="p-6 sm:p-7 border-b border-slate-100 flex items-center justify-between">

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
                Product editor
              </p>

              <h2 className="mt-1 text-xl font-bold">
                {editingId
                  ? "Edit product"
                  : "Add new product"}
              </h2>
            </div>

            {editingId && (
              <button
                onClick={resetForm}
                className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-50"
                title="Cancel edit"
              >
                <X size={18} />
              </button>
            )}

          </div>

          <form
            onSubmit={handleSubmit}
            className="p-6 sm:p-7"
          >

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Product name
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Nike Air Max"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Category
                </label>

                <input
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  placeholder="e.g. Shoes"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Price
                </label>

                <input
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="4999"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Stock quantity
                </label>

                <input
                  name="stockQuantity"
                  type="number"
                  min="0"
                  value={form.stockQuantity}
                  onChange={handleChange}
                  placeholder="10"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50/50"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold mb-2">
                  Image URL
                </label>

                <input
                  name="imageUrl"
                  value={form.imageUrl}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50/50"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold mb-2">
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the product..."
                  rows={4}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50/50 resize-y"
                />
              </div>

            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-6">

              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary"
              >
                <PackagePlus size={17} />

                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Product"
                  : "Add Product"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              )}

            </div>

          </form>

        </section>

        {/* INVENTORY */}

        <section className="bg-white rounded-3xl border border-slate-200 soft-shadow overflow-hidden">

          <div className="p-6 sm:p-7 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

            <div>
              <h2 className="text-xl font-bold">
                Inventory
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                {filteredProducts.length} products shown
              </p>
            </div>

            <div className="relative w-full sm:w-80">

              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search products..."
                className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-3 bg-slate-50/50"
              />

            </div>

          </div>

          {loading ? (
            <div className="p-10 text-center text-slate-500">
              Loading inventory...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                <PackagePlus size={23} />
              </div>

              <h3 className="mt-4 font-bold">
                No products found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Try another search or add your first product.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">

              {filteredProducts.map((product) => (

                <div
                  key={product.id}
                  className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center gap-5"
                >

                  <div className="flex items-center gap-4 flex-1 min-w-0">

                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-16 h-16 rounded-2xl object-cover bg-slate-100 shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                        <ImageIcon size={20} />
                      </div>
                    )}

                    <div className="min-w-0">

                      <div className="flex items-center gap-2 flex-wrap">

                        <h3 className="font-bold text-lg truncate">
                          {product.name}
                        </h3>

                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            product.is_active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {product.is_active
                            ? "Active"
                            : "Inactive"}
                        </span>

                      </div>

                      <p className="text-sm text-slate-500 mt-1">
                        {product.category}
                      </p>

                      <p className="text-xs text-slate-400 mt-1">
                        Product ID #{product.id}
                      </p>

                    </div>

                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 lg:w-[420px]">

                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-400">
                        Price
                      </p>

                      <p className="mt-1 font-bold">
                        ₹
                        {Number(product.price).toLocaleString(
                          "en-IN"
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-400">
                        Stock
                      </p>

                      <span
                        className={`inline-flex mt-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                          Number(product.stock_quantity) <= 0
                            ? "bg-rose-50 text-rose-700"
                            : Number(product.stock_quantity) <= 5
                            ? "bg-amber-50 text-amber-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {product.stock_quantity}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 col-span-2 sm:col-span-1">

                      <button
                        onClick={() =>
                          startEdit(product)
                        }
                        className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-50"
                        title="Edit"
                      >
                        <Edit3 size={17} />
                      </button>

                      <button
                        onClick={() =>
                          handleDelete(product.id)
                        }
                        className="w-10 h-10 rounded-xl border border-rose-200 text-rose-600 flex items-center justify-center hover:bg-rose-50"
                        title="Delete"
                      >
                        <Trash2 size={17} />
                      </button>

                    </div>

                  </div>

                </div>

              ))}

            </div>
          )}

        </section>

      </main>

    </div>
  );
}

export default AdminProducts;