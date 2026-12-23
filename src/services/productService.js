
const {pool} = require("./mysql")

async function getAllProducts() {
    const [rows] =  await pool.query("SELECT * FROM products")
    return rows
}
async  function fetchSingleProduct(slug){
    const [rows] = await pool.query("SELECT * FROM products  WHERE slug=? LIMIT 1",[slug])
    return rows[0] || null
}

async function searchProductByName(searchTerm) {
    const escaped = searchTerm.replace(/[\\%_]/g, "\\$&");
    const [rows] = await pool.query(
        "SELECT * FROM products WHERE name LIKE ?",
        [`${escaped}%`]
    );
    return rows;
}
async function orderByPrice(order = "DESC") {
    const sortOrder = order.toUpperCase() === "ASC" ? "ASC" : "DESC";

    const [rows] = await pool.query(
        `SELECT * FROM products ORDER BY price ${sortOrder}`
    );
    return rows;
}

async  function fetchSingleProductById(id){
    const [rows] = await pool.query("SELECT * FROM products  WHERE id=? LIMIT 1",[id])
    return rows[0] || null
}
async function getCartProducts(cartProductsIds) {
    const placeholders = cartProductsIds.map(() => "?").join(",")
    const [rows] = await pool.query(
        `SELECT * FROM products WHERE id IN (${placeholders})`,
        cartProductsIds
    );

    return rows;
}
module.exports = {
    getAllProducts,
    fetchSingleProduct,
    getCartProducts,
    fetchSingleProductById,
    searchProductByName,
    orderByPrice
}