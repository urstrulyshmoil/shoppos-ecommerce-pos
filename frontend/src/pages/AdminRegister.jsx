import { useState } from "react";
import {
    ArrowRight,
    CheckCircle2,
    Eye,
    EyeOff,
    Store,
    ShieldCheck,
    Zap
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function AdminRegister() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        storeName: "",
        name: "",
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (event) => {
        setForm({
            ...form,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (
            !form.storeName.trim() ||
            !form.name.trim() ||
            !form.email.trim() ||
            !form.password
        ) {
            setError(
                "Please complete all required fields."
            );
            return;
        }

        if (form.password.length < 6) {
            setError(
                "Password must contain at least 6 characters."
            );
            return;
        }

        try {
            setLoading(true);

            const response = await api.post(
                "/auth/signup",
                {
                    storeName: form.storeName.trim(),
                    name: form.name.trim(),
                    email: form.email.trim(),
                    password: form.password
                }
            );

            if (response.data.success) {
                setSuccess(
                    "Store created successfully. Redirecting to login..."
                );

                setTimeout(() => {
                    navigate("/admin/login");
                }, 1200);
            }

        } catch (err) {
            console.error("ADMIN REGISTER ERROR:", err);

            setError(
                err.response?.data?.message ||
                "Unable to create store account."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-4 py-10">

            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-indigo-500/20 blur-3xl" />
                <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full bg-cyan-400/10 blur-3xl" />
            </div>

            <div className="relative w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">

                {/* LEFT */}

                <div className="hidden lg:block">

                    <div className="inline-flex items-center gap-3">

                        <div className="w-11 h-11 rounded-2xl bg-white text-slate-950 flex items-center justify-center">
                            <Store size={22} />
                        </div>

                        <div>
                            <p className="font-black text-xl">
                                ShopPOS
                            </p>

                            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                                Store Management
                            </p>
                        </div>

                    </div>

                    <p className="mt-10 text-sm font-bold uppercase tracking-[0.2em] text-indigo-300">
                        Start your store
                    </p>

                    <h1 className="mt-4 text-5xl xl:text-6xl font-black tracking-tight leading-[0.98]">
                        Build your store.
                        <br />
                        <span className="text-slate-400">
                            Run everything from one place.
                        </span>
                    </h1>

                    <p className="mt-7 text-lg leading-8 text-slate-400 max-w-xl">
                        Create a store owner account and manage your
                        inventory, POS sales and online orders from a
                        single management portal.
                    </p>

                    <div className="mt-9 space-y-4">

                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-indigo-300">
                                <Zap size={17} />
                            </div>

                            <span className="text-slate-300">
                                Shared real-time inventory
                            </span>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-emerald-300">
                                <ShieldCheck size={17} />
                            </div>

                            <span className="text-slate-300">
                                Store-level data isolation
                            </span>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-cyan-300">
                                <CheckCircle2 size={17} />
                            </div>

                            <span className="text-slate-300">
                                Online + POS order management
                            </span>
                        </div>

                    </div>

                </div>

                {/* FORM */}

                <div className="w-full max-w-xl lg:ml-auto">

                    <div className="mb-7 lg:hidden">

                        <Link
                            to="/"
                            className="inline-flex items-center gap-3"
                        >
                            <div className="w-10 h-10 rounded-xl bg-white text-slate-950 flex items-center justify-center">
                                <Store size={20} />
                            </div>

                            <span className="font-black text-xl">
                                ShopPOS
                            </span>
                        </Link>

                    </div>

                    <div className="bg-white text-slate-950 rounded-3xl p-6 sm:p-8 shadow-2xl">

                        <div className="mb-7">

                            <p className="text-sm font-bold text-indigo-600">
                                Store owner registration
                            </p>

                            <h2 className="mt-1 text-3xl font-black tracking-tight">
                                Create your store
                            </h2>

                            <p className="mt-2 text-sm text-slate-500">
                                Set up your management account in a few
                                seconds.
                            </p>

                        </div>

                        {error && (
                            <div className="mb-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 text-sm">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="mb-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 text-sm">
                                {success}
                            </div>
                        )}

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5"
                        >

                            <div>

                                <label className="block text-sm font-bold mb-2">
                                    Store Name
                                </label>

                                <input
                                    name="storeName"
                                    value={form.storeName}
                                    onChange={handleChange}
                                    placeholder="e.g. Owais Footwear"
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3.5 bg-slate-50/50"
                                />

                            </div>

                            <div>

                                <label className="block text-sm font-bold mb-2">
                                    Owner Name
                                </label>

                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Your full name"
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3.5 bg-slate-50/50"
                                />

                            </div>

                            <div>

                                <label className="block text-sm font-bold mb-2">
                                    Email Address
                                </label>

                                <input
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="owner@yourstore.com"
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3.5 bg-slate-50/50"
                                />

                            </div>

                            <div>

                                <label className="block text-sm font-bold mb-2">
                                    Password
                                </label>

                                <div className="relative">

                                    <input
                                        name="password"
                                        type={
                                            showPassword
                                                ? "text"
                                                : "password"
                                        }
                                        autoComplete="new-password"
                                        value={form.password}
                                        onChange={handleChange}
                                        placeholder="Minimum 6 characters"
                                        className="w-full border border-slate-200 rounded-xl px-4 py-3.5 pr-12 bg-slate-50/50"
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(
                                                !showPassword
                                            )
                                        }
                                        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                                    >
                                        {showPassword ? (
                                            <EyeOff size={18} />
                                        ) : (
                                            <Eye size={18} />
                                        )}
                                    </button>

                                </div>

                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-xl bg-slate-950 text-white py-4 font-extrabold flex items-center justify-center gap-2 hover:bg-indigo-600 transition disabled:opacity-50"
                            >
                                {loading
                                    ? "Creating Store..."
                                    : "Create Store"}

                                {!loading && (
                                    <ArrowRight size={18} />
                                )}
                            </button>

                        </form>

                        <div className="mt-7 pt-6 border-t border-slate-100 text-center text-sm text-slate-500">

                            Already have a store?

                            <Link
                                to="/admin/login"
                                className="ml-1 font-bold text-indigo-600 hover:text-indigo-700"
                            >
                                Sign in
                            </Link>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default AdminRegister;