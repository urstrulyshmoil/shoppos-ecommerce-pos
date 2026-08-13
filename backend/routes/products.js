const express = require("express");

const pool = require("../config/db");
const authenticateToken = require("../middleware/auth");

const router = express.Router();

// ============================================
// PUBLIC CUSTOMER PRODUCTS
// ============================================
// Customer website uses this endpoint.
// No login required.
// Only active products are returned.
// ============================================

router.get("/store", async (req, res) => {
  try {
    const [products] = await pool.query(
      `SELECT
        id,
        name,
        category,
        price,
        stock_quantity,
        description,
        image_url
       FROM products
       WHERE is_active = TRUE
       ORDER BY created_at DESC`
    );

    res.json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {
    console.error("PUBLIC PRODUCTS ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch products"
    });
  }
});


// ============================================
// CREATE PRODUCT
// ============================================

router.post("/", authenticateToken, async (req, res) => {
  try {

    const {
      name,
      category,
      price,
      stockQuantity,
      description,
      imageUrl
    } = req.body;

    if (
      !name ||
      !category ||
      price === undefined ||
      stockQuantity === undefined
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name, category, price and stock quantity are required"
      });
    }

    const [result] = await pool.query(
      `INSERT INTO products
      (
        store_id,
        name,
        category,
        price,
        stock_quantity,
        description,
        image_url
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.storeId,
        name,
        category,
        price,
        stockQuantity,
        description || null,
        imageUrl || null
      ]
    );

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      productId: result.insertId
    });

  } catch (error) {

    console.error("CREATE PRODUCT ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create product"
    });
  }
});


// ============================================
// GET ALL PRODUCTS FOR LOGGED-IN STORE
// ============================================

router.get("/", authenticateToken, async (req, res) => {
  try {

    const [products] = await pool.query(
      `SELECT
        id,
        name,
        category,
        price,
        stock_quantity,
        description,
        image_url,
        is_active,
        created_at,
        updated_at
       FROM products
       WHERE store_id = ?
       ORDER BY created_at DESC`,
      [req.user.storeId]
    );

    res.json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {

    console.error("GET PRODUCTS ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch products"
    });
  }
});


// ============================================
// GET SINGLE PRODUCT
// ============================================

router.get("/:id", authenticateToken, async (req, res) => {
  try {

    const productId = req.params.id;

    const [products] = await pool.query(
      `SELECT
        id,
        name,
        category,
        price,
        stock_quantity,
        description,
        image_url,
        is_active,
        created_at,
        updated_at
       FROM products
       WHERE id = ?
       AND store_id = ?`,
      [
        productId,
        req.user.storeId
      ]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.json({
      success: true,
      product: products[0]
    });

  } catch (error) {

    console.error("GET PRODUCT ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch product"
    });
  }
});


// ============================================
// UPDATE PRODUCT
// ============================================

router.put("/:id", authenticateToken, async (req, res) => {
  try {

    const productId = req.params.id;

    const {
      name,
      category,
      price,
      stockQuantity,
      description,
      imageUrl,
      isActive
    } = req.body;

    const [result] = await pool.query(
      `UPDATE products
       SET
         name = ?,
         category = ?,
         price = ?,
         stock_quantity = ?,
         description = ?,
         image_url = ?,
         is_active = ?
       WHERE id = ?
       AND store_id = ?`,
      [
        name,
        category,
        price,
        stockQuantity,
        description || null,
        imageUrl || null,
        isActive !== undefined ? isActive : true,
        productId,
        req.user.storeId
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.json({
      success: true,
      message: "Product updated successfully"
    });

  } catch (error) {

    console.error("UPDATE PRODUCT ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update product"
    });
  }
});


// ============================================
// DELETE PRODUCT
// ============================================

router.delete("/:id", authenticateToken, async (req, res) => {
  try {

    const productId = req.params.id;

    const [result] = await pool.query(
      `DELETE FROM products
       WHERE id = ?
       AND store_id = ?`,
      [
        productId,
        req.user.storeId
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.json({
      success: true,
      message: "Product deleted successfully"
    });

  } catch (error) {

    console.error("DELETE PRODUCT ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete product"
    });
  }
});


module.exports = router;