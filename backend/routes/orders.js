const express = require("express");

const pool = require("../config/db");
const authenticateToken = require("../middleware/auth");

const {
  sendOrderConfirmationEmail,
  sendOrderStatusEmail
} = require("../services/emailService");

const router = express.Router();


// =====================================================
// POS CHECKOUT
// =====================================================

router.post("/pos", authenticateToken, async (req, res) => {

  const connection = await pool.getConnection();

  try {

    const {
      customerName,
      customerEmail,
      items
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {

      connection.release();

      return res.status(400).json({
        success: false,
        message: "Cart cannot be empty"
      });
    }

    await connection.beginTransaction();

    let subtotal = 0;

    const orderItems = [];

    // Check products and stock
    for (const item of items) {

      const productId = item.productId;
      const quantity = Number(item.quantity);

      if (!productId || !quantity || quantity <= 0) {
        throw new Error("Invalid product or quantity");
      }

      const [products] = await connection.query(
        `SELECT
          id,
          name,
          price,
          stock_quantity
         FROM products
         WHERE id = ?
         AND store_id = ?
         AND is_active = TRUE
         FOR UPDATE`,
        [
          productId,
          req.user.storeId
        ]
      );

      if (products.length === 0) {
        throw new Error(`Product ${productId} not found`);
      }

      const product = products[0];

      if (product.stock_quantity < quantity) {
        throw new Error(
          `Insufficient stock for ${product.name}. Available: ${product.stock_quantity}`
        );
      }

      const itemSubtotal =
        Number(product.price) * quantity;

      subtotal += itemSubtotal;

      orderItems.push({
        productId: product.id,
        quantity,
        price: product.price,
        subtotal: itemSubtotal
      });
    }

    const tax = 0;

    const total = subtotal + tax;


    // Create order
    const [orderResult] = await connection.query(
      `INSERT INTO orders
      (
        store_id,
        customer_name,
        customer_email,
        source,
        status,
        subtotal,
        tax,
        total
      )
      VALUES (?, ?, ?, 'POS', 'CONFIRMED', ?, ?, ?)`,
      [
        req.user.storeId,
        customerName || "Walk-in Customer",
        customerEmail || "walkin@store.local",
        subtotal,
        tax,
        total
      ]
    );

    const orderId = orderResult.insertId;


    // Create order items + reduce stock
    for (const item of orderItems) {

      await connection.query(
        `INSERT INTO order_items
        (
          order_id,
          product_id,
          quantity,
          price,
          subtotal
        )
        VALUES (?, ?, ?, ?, ?)`,
        [
          orderId,
          item.productId,
          item.quantity,
          item.price,
          item.subtotal
        ]
      );

      await connection.query(
        `UPDATE products
         SET stock_quantity = stock_quantity - ?
         WHERE id = ?
         AND store_id = ?`,
        [
          item.quantity,
          item.productId,
          req.user.storeId
        ]
      );
    }


    await connection.commit();

    sendOrderConfirmationEmail({
      customerEmail,
      customerName: customerName || "Customer",
      orderId,
      total
    }).catch((emailError) => {
      console.error(
        "BACKGROUND ORDER CONFIRMATION EMAIL ERROR:",
        emailError
      );
    });

    res.status(201).json({
      success: true,
      message: "POS purchase completed successfully",
      order: {
        id: orderId,
        source: "POS",
        status: "CONFIRMED",
        subtotal,
        tax,
        total
      }
    });

  } catch (error) {

    await connection.rollback();

    console.error("POS CHECKOUT ERROR:", error);

    res.status(400).json({
      success: false,
      message: error.message || "POS checkout failed"
    });

  } finally {

    connection.release();
  }
});


// =====================================================
// ONLINE CHECKOUT
// =====================================================

router.post("/online", async (req, res) => {

  const connection = await pool.getConnection();

  try {

    const {
      customerName,
      customerEmail,
      items
    } = req.body;

    // Validate customer email
    if (!customerEmail) {
      connection.release();

      return res.status(400).json({
        success: false,
        message: "Customer email is required"
      });
    }

    // Validate cart
    if (!items || !Array.isArray(items) || items.length === 0) {
      connection.release();

      return res.status(400).json({
        success: false,
        message: "Cart cannot be empty"
      });
    }

    await connection.beginTransaction();

    let subtotal = 0;

    const orderItems = [];

    // =====================================================
    // CHECK PRODUCTS AND STOCK
    // =====================================================

    for (const item of items) {

      const productId = item.productId;
      const quantity = Number(item.quantity);

      if (!productId || !quantity || quantity <= 0) {
        throw new Error("Invalid product or quantity");
      }

      const [products] = await connection.query(
        `SELECT
          id,
          name,
          price,
          stock_quantity
         FROM products
         WHERE id = ?
         AND is_active = TRUE
         FOR UPDATE`,
        [productId]
      );

      if (products.length === 0) {
        throw new Error(`Product ${productId} not found`);
      }

      const product = products[0];

      // =====================================================
      // STOCK CHECK
      // =====================================================

      if (product.stock_quantity < quantity) {

        throw new Error(
          `Insufficient stock for ${product.name}. Available: ${product.stock_quantity}`
        );

      }

      const itemSubtotal =
        Number(product.price) * quantity;

      subtotal += itemSubtotal;

      orderItems.push({
        productId: product.id,
        quantity,
        price: product.price,
        subtotal: itemSubtotal
      });
    }

    // =====================================================
    // TAX
    // =====================================================

    const tax = 0;

    const total = subtotal + tax;

    // =====================================================
    // CREATE ONLINE ORDER
    // =====================================================

    const [orderResult] = await connection.query(
      `INSERT INTO orders
      (
        store_id,
        customer_name,
        customer_email,
        source,
        status,
        subtotal,
        tax,
        total
      )
      VALUES (?, ?, ?, 'ONLINE', 'PENDING', ?, ?, ?)`,
      [
        1,
        customerName || "Online Customer",
        customerEmail,
        subtotal,
        tax,
        total
      ]
    );

    const orderId = orderResult.insertId;

    // =====================================================
    // CREATE ORDER ITEMS + REDUCE STOCK
    // =====================================================

    for (const item of orderItems) {

      await connection.query(
        `INSERT INTO order_items
        (
          order_id,
          product_id,
          quantity,
          price,
          subtotal
        )
        VALUES (?, ?, ?, ?, ?)`,
        [
          orderId,
          item.productId,
          item.quantity,
          item.price,
          item.subtotal
        ]
      );

      await connection.query(
        `UPDATE products
         SET stock_quantity = stock_quantity - ?
         WHERE id = ?`,
        [
          item.quantity,
          item.productId
        ]
      );
    }

    // =====================================================
    // COMMIT
    // =====================================================

    await connection.commit();

    // =====================================================
    // SEND ORDER CONFIRMATION EMAIL
    // =====================================================

    try {

      const {
        sendOrderConfirmationEmail
      } = require("../services/emailService");

      sendOrderConfirmationEmail({
        customerEmail,
        customerName: customerName || "Customer",
        orderId,
        total
      }).catch((emailError) => {

        console.error(
          "ORDER CONFIRMATION EMAIL ERROR:",
          emailError
        );

      });

    } catch (emailError) {

      console.error(
        "EMAIL SERVICE ERROR:",
        emailError
      );

    }

    // =====================================================
    // RESPONSE
    // =====================================================

    res.status(201).json({

      success: true,

      message: "Online order placed successfully",

      order: {
        id: orderId,
        source: "ONLINE",
        status: "PENDING",
        customerEmail,
        subtotal,
        tax,
        total
      }

    });

  } catch (error) {

    await connection.rollback();

    console.error(
      "ONLINE CHECKOUT ERROR:",
      error
    );

    res.status(400).json({

      success: false,

      message:
        error.message ||
        "Online checkout failed"

    });

  } finally {

    connection.release();

  }

});

// =====================================================
// GET ALL ORDERS FOR STORE
// =====================================================

router.get("/", authenticateToken, async (req, res) => {

  try {

    const [orders] = await pool.query(
      `SELECT
        id,
        customer_name,
        customer_email,
        source,
        status,
        subtotal,
        tax,
        total,
        created_at,
        updated_at
       FROM orders
       WHERE store_id = ?
       ORDER BY created_at DESC`,
      [req.user.storeId]
    );

    res.json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {

    console.error("GET ORDERS ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch orders"
    });
  }
});



// =====================================================
// CUSTOMER MY ORDERS
// =====================================================

router.get("/customer", async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Customer email is required"
      });
    }

    const [orders] = await pool.query(
      `SELECT
        id,
        customer_name,
        customer_email,
        source,
        status,
        subtotal,
        tax,
        total,
        created_at,
        updated_at
       FROM orders
       WHERE customer_email = ?
       ORDER BY created_at DESC`,
      [email]
    );

    res.json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    console.error("CUSTOMER ORDERS ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch customer orders"
    });
  }
});

// =====================================================
// GET SINGLE ORDER
// =====================================================

router.get("/:id", authenticateToken, async (req, res) => {

  try {

    const orderId = req.params.id;


    const [orders] = await pool.query(
      `SELECT
        id,
        customer_name,
        customer_email,
        source,
        status,
        subtotal,
        tax,
        total,
        created_at,
        updated_at
       FROM orders
       WHERE id = ?
       AND store_id = ?`,
      [
        orderId,
        req.user.storeId
      ]
    );


    if (orders.length === 0) {

      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }


    const [items] = await pool.query(
      `SELECT
        oi.id,
        oi.product_id,
        p.name AS product_name,
        oi.quantity,
        oi.price,
        oi.subtotal
       FROM order_items oi
       INNER JOIN products p
       ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [orderId]
    );


    res.json({
      success: true,
      order: {
        ...orders[0],
        items
      }
    });

  } catch (error) {

    console.error("GET ORDER ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch order"
    });
  }
});


// =====================================================
// UPDATE ORDER STATUS
// =====================================================

router.put("/:id/status", authenticateToken, async (req, res) => {

  try {

    const orderId = req.params.id;

    const { status } = req.body;


    const allowedStatuses = [
      "PENDING",
      "CONFIRMED",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED"
    ];


    if (!allowedStatuses.includes(status)) {

      return res.status(400).json({
        success: false,
        message: "Invalid order status"
      });
    }


    // Check order belongs to this store
    const [existingOrders] = await pool.query(
      `SELECT
        id,
        customer_email,
        status
       FROM orders
       WHERE id = ?
       AND store_id = ?`,
      [
        orderId,
        req.user.storeId
      ]
    );


    if (existingOrders.length === 0) {

      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }


    const oldStatus = existingOrders[0].status;

    const customerEmail =
      existingOrders[0].customer_email;


    // Update status
    await pool.query(
      `UPDATE orders
       SET status = ?
       WHERE id = ?
       AND store_id = ?`,
      [
        status,
        orderId,
        req.user.storeId
      ]
    );


    // Send notification email
    sendOrderStatusEmail({
      customerEmail,
      customerName: "Customer",
      orderId,
      status
    }).catch((emailError) => {
      console.error(
        "BACKGROUND EMAIL ERROR:",
        emailError
      );
    });


    res.json({
      success: true,
      message: "Order status updated successfully",

      order: {
        id: Number(orderId),
        oldStatus,
        newStatus: status,
        customerEmail
      }
    });

  } catch (error) {

    console.error("UPDATE ORDER STATUS ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update order status"
    });
  }
});


module.exports = router;