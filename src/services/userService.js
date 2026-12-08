
const {pool} = require("./mysql")
// Prepared Query
async  function  createUser(name,email,password) {
    const [result] = await  pool.query("INSERT INTO users (name,email,password) VALUES (?,?,?)",[
        name,email,password

    ]);
    return result.insertId
}

async function getAllUsers() {
   const [users] =  await pool.query("SELECT name,email FROM users")
    return users
}
async function userExists(email) {

    const [rows] =  await pool.query("SELECT id,password FROM users WHERE email=? LIMIT 1",[email]);

    return rows.length > 0
}

async function getUserByEmail(email) {
    const [rows] =  await pool.query("SELECT * FROM users WHERE email=? LIMIT 1",[email]);
    return rows[0] || null
}


module.exports = {
    createUser,
     getAllUsers,
    userExists,
    getUserByEmail
}