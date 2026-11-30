import mysql from "mysql2/promise";

let con;

try {
  con = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root",
    database: "phonebook",
  });
  await con.ping();
  console.log("Connected to MySQL database 'phonebook'");
} catch (err) {
  console.error("Connection error:", err.message);
}

export default con;