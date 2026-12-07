import mysql from "mysql2";

const db = mysql.createConnection({ 
    host: "localhost", 
    // eliminating risk of using 'root' as user. Instead use a db user from a
    // separate local database 
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: "shop" });

function getUser(username) {
    // using a placeholder to fix SQL injection in bad_sql.js
    // Also, modifying query to select specific data instead of all details.
  const query = "SELECT id, name, email FROM users WHERE name = ?";
  db.query(query, [username], (err, rows) => {
    if (err) throw err;
    console.log(rows);
    // fix to avoid the script running in case open connection keeps it alive
    db.end();
  });
}
// check that a username was given
if (!process.argv[2]) {
  console.log("Usage: node app.js <username>");
  process.exit(1);
}
getUser(process.argv[2]);