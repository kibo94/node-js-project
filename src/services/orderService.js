const {pool} = require("./mysql");

async  function  createOrder(userId) {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS orders (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            CONSTRAINT fk_orders_users
                FOREIGN KEY (user_id)
                REFERENCES users(id)
                ON DELETE RESTRICT
        )
    `);

    const [result] = await pool.query(
        `INSERT INTO orders (user_id) VALUES (?)`,
        [userId]
    );

    return result.insertId;
}
async  function  createOrderItem({orderId,productId,price,quantity = 1,}) {
   await createOrderItemsTable()

    const [result] = await pool.query(`
        INSERT INTO order_items
        (order_id, product_id, quantity, price)
        VALUES (?, ?, ?, ?)
    `, [
        orderId,
        productId,
        quantity,
        price
    ]);

    return result.insertId;
}

async function createOrderItemsTable() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS order_items (
            id INT AUTO_INCREMENT PRIMARY KEY,
            order_id INT NOT NULL,
            product_id INT NOT NULL,
            quantity INT NOT NULL,
            price DECIMAL(10, 2) NOT NULL,

            CONSTRAINT fk_order_items_orders
                FOREIGN KEY (order_id)
                REFERENCES orders(id)
                ON DELETE CASCADE,

            CONSTRAINT fk_order_items_products
                FOREIGN KEY (product_id)
                REFERENCES products(id)
                ON DELETE RESTRICT
        )
    `);
}

async  function  fetchOrdersByUserId(userId) {
    const [rows] = await pool.query(`
        SELECT
            o.id AS orderId,
            o.user_id AS userId,
            o.created_at AS createdAt,

            oi.id AS orderItemId,
            oi.product_id AS product_id,
            oi.quantity,
            oi.price

        FROM orders AS o
        INNER JOIN  order_items AS oi
            ON o.id = oi.order_id

        WHERE o.user_id = ?
        ORDER BY o.created_at DESC
    `, [userId]);

    const orders = new Map();

    for (const { orderId, userId, createdAt, ...item } of rows) {
        if (!orders.has(orderId)) {
            orders.set(orderId, { orderId, userId, createdAt, items: [] });
        }

        if (item.orderItemId !== null) {
            orders.get(orderId).items.push(item);
        }
    }
    return [...orders.values()];

    // const ordersData = await Promise.all(
    //     orders.map(async (order) => {
    //         const data = await fetchOrderItemsByOrderId(order.id);
    //         return {
    //             ...order,
    //             items: data
    //         };
    //     })
    // );


}

// const fetchOrderItemsByOrderId = async (orderId) => {
//     const [items] = await pool.query(
//         `SELECT price, quantity,product_id  FROM order_items WHERE order_id = ?`,
//         [orderId]
//     );
//
//     return items;
// };
module.exports = {
    createOrder,
    createOrderItem,
    fetchOrdersByUserId,

}
