import mysql from "mysql2/promise";

const con = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "root",
  database: "phonebook",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

let connection;
try {
  connection = await con.getConnection();
  await connection.ping();
  console.log("Connected to MySQL database 'phonebook'");
} catch (err) {
  console.error("Connection error:", err.message);
} finally {
  if (connection) connection.release();
}

export default con;