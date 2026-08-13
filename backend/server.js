const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./config/db");

const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");
const orderRoutes = require("./routes/orders");

const app = express();


// ============================================
// MIDDLEWARE
// ============================================

app.use(cors());
app.use(express.json());


// ============================================
// BASIC TEST
// ============================================

app.get("/", (req, res) => {
  res.json({
    message: "E-Commerce POS API is running"
  });
});


// ============================================
// DATABASE TEST
// ============================================

app.get("/api/test-db", async (req, res) => {

  try {

    const [rows] = await pool.query(
      "SELECT 1 AS result"
    );

    res.json({
      success: true,
      message: "MySQL connected successfully",
      database: rows
    });

  } catch (error) {

    console.error("DATABASE ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
      error: error.message
    });
  }
});


// ============================================
// AUTH
// ============================================

app.use("/api/auth", authRoutes);


// ============================================
// PRODUCTS
// ============================================

app.use("/api/products", productRoutes);


// ============================================
// ORDERS
// ============================================

app.use("/api/orders", orderRoutes);


// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});