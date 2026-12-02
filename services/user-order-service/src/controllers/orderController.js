
const { pool } = require("../config/db");
const { getChannel } = require("../config/rabbitmq");

// CREATE ORDER
const createOrder = async (req, res) => {
  try {
    const { restaurant_id, items, total_amount } = req.body;

    if (!restaurant_id || !Array.isArray(items) ||
        items.length === 0 || total_amount == null ||
        !Number.isFinite(Number(total_amount)) ||
        Number(total_amount) <= 0) {
      return res.status(400).json({
        message: "Valid restaurant_id, items and total_amount are required",
      });
    }

    const result = await pool.query(
      `INSERT INTO orders
       (user_id, restaurant_id, items, total_amount)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        req.user.id,
        restaurant_id,
        JSON.stringify(items),
        Number(total_amount),
      ]
    );

    const order = result.rows[0];

    const channel = getChannel();

    channel.sendToQueue(
      "order_events",
      Buffer.from(
        JSON.stringify({
          event: "order.created",
          data: order,
        })
      ),
      { persistent: true }
    );

    res.status(201).json({
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    console.error("Create order error:", error.message);

    res.status(500).json({
      message: "Failed to create order",
    });
  }
};

// GET ALL ORDERS FOR LOGGED-IN USER
const getOrders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM orders
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.status(200).json({
      orders: result.rows,
    });
  } catch (error) {
    console.error("Get orders error:", error.message);

    res.status(500).json({
      message: "Failed to fetch orders",
    });
  }
};

// GET SINGLE ORDER
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT * FROM orders
       WHERE id = $1 AND user_id = $2`,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.status(200).json({
      order: result.rows[0],
    });
  } catch (error) {
    console.error("Get order error:", error.message);

    res.status(500).json({
      message: "Failed to fetch order",
    });
  }
};

// CANCEL ORDER
const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `UPDATE orders
       SET status = 'CANCELLED'
       WHERE id = $1
         AND user_id = $2
         AND status = 'PLACED'
       RETURNING *`,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Order not found or cannot be cancelled",
      });
    }

    const order = result.rows[0];

    const channel = getChannel();

    channel.sendToQueue(
      "order_events",
      Buffer.from(
        JSON.stringify({
          event: "order.cancelled",
          data: order,
        })
      ),
      { persistent: true }
    );

    res.status(200).json({
      message: "Order cancelled successfully",
      order,
    });
  } catch (error) {
    console.error("Cancel order error:", error.message);

    res.status(500).json({
      message: "Failed to cancel order",
    });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  cancelOrder,
};
