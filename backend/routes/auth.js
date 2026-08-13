const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const pool = require("../config/db");

const router = express.Router();


// ============================================
// SIGN UP
// ============================================

router.post("/signup", async (req, res) => {
  try {
    const {
      storeName,
      name,
      email,
      password
    } = req.body;

    // Basic validation
    if (!storeName || !name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    // Check whether store email already exists
    const [existingStore] = await pool.query(
      "SELECT id FROM stores WHERE email = ?",
      [email]
    );

    if (existingStore.length > 0) {
      return res.status(409).json({
        success: false,
        message: "A store with this email already exists"
      });
    }

    // Create store
    const [storeResult] = await pool.query(
      "INSERT INTO stores (name, email) VALUES (?, ?)",
      [storeName, email]
    );

    const storeId = storeResult.insertId;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create owner account
    const [userResult] = await pool.query(
      `INSERT INTO users
       (store_id, name, email, password, role)
       VALUES (?, ?, ?, ?, 'owner')`,
      [
        storeId,
        name,
        email,
        hashedPassword
      ]
    );

    res.status(201).json({
      success: true,
      message: "Store and owner account created successfully",
      storeId,
      userId: userResult.insertId
    });

  } catch (error) {

    console.error("SIGNUP ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Signup failed"
    });
  }
});


// ============================================
// LOGIN
// ============================================

router.post("/login", async (req, res) => {
  try {

    const {
      email,
      password
    } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    // Find user
    const [users] = await pool.query(
      `SELECT
        users.id,
        users.store_id,
        users.name,
        users.email,
        users.password,
        users.role,
        stores.name AS store_name
       FROM users
       INNER JOIN stores
       ON users.store_id = stores.id
       WHERE users.email = ?`,
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const user = users[0];

    // Compare password
    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // Create JWT
    const token = jwt.sign(
      {
        userId: user.id,
        storeId: user.store_id,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d"
      }
    );

    res.json({
      success: true,
      message: "Login successful",

      token,

      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        storeId: user.store_id,
        storeName: user.store_name
      }
    });

  } catch (error) {

    console.error("LOGIN ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Login failed"
    });
  }
});


module.exports = router;