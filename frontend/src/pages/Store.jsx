import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function Store() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await api.get("/products/public");
            setProducts(response.data.products || []);
        } catch (error) {
            console.error(error);

            setError(
                "Unable to load products. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="store-page">
                <div className="loading">
                    Loading products...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="store-page">
                <div className="error">
                    {error}
                </div>
            </div>
        );
    }

    return (
        <div className="store-page">

            {/* HEADER */}

            <header className="store-header">

                <div>
                    <h1>ShopSphere</h1>
                    <p>Quality products. Simple shopping.</p>
                </div>

                <div className="store-actions">

                    <Link to="/">
                        Home
                    </Link>

                    <Link to="/cart">
                        Cart
                    </Link>

                </div>

            </header>


            {/* PRODUCTS */}

            <section className="products-section">

                <div className="section-heading">

                    <div>
                        <span className="eyebrow">
                            OUR COLLECTION
                        </span>

                        <h2>
                            Discover our products
                        </h2>
                    </div>

                    <span className="product-count">
                        {products.length} products
                    </span>

                </div>


                {products.length === 0 ? (

                    <div className="empty-state">
                        <h3>No products available</h3>

                        <p>
                            Products added by the store owner
                            will appear here.
                        </p>
                    </div>

                ) : (

                    <div className="product-grid">

                        {products
                            .filter((product) => product.is_active)
                            .map((product) => (

                                <Link
                                    to={`/products/${product.id}`}
                                    className="product-card"
                                    key={product.id}
                                >

                                    <div className="product-image">

                                        {product.image_url ? (

                                            <img
                                                src={product.image_url}
                                                alt={product.name}
                                            />

                                        ) : (

                                            <div className="image-placeholder">
                                                No Image
                                            </div>

                                        )}

                                        <span
                                            className={
                                                product.stock_quantity > 0
                                                    ? "stock-badge in-stock"
                                                    : "stock-badge out-stock"
                                            }
                                        >
                                            {product.stock_quantity > 0
                                                ? "In Stock"
                                                : "Out of Stock"}
                                        </span>

                                    </div>


                                    <div className="product-info">

                                        <span className="category">
                                            {product.category}
                                        </span>

                                        <h3>
                                            {product.name}
                                        </h3>

                                        <div className="product-bottom">

                                            <strong>
                                                ₹{Number(product.price).toLocaleString("en-IN")}
                                            </strong>

                                            {product.stock_quantity > 0 && (
                                                <span>
                                                    {product.stock_quantity} left
                                                </span>
                                            )}

                                        </div>

                                    </div>

                                </Link>

                            ))}

                    </div>

                )}

            </section>

        </div>
    );
}

export default Store;