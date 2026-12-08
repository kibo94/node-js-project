const msql = require('mysql2/promise');

const pool = msql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'node_kurs',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit :0
})
module.exports = {pool}




