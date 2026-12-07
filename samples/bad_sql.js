import mysql from "mysql2";

const db = mysql.createConnection({ host: "localhost", user: "root", database: "shop" });

function getUser(username) {
  const query = "SELECT * FROM users WHERE name = '" + username + "'";
  db.query(query, (err, rows) => {
    if (err) throw err;
    console.log(rows);
  });
}

getUser(process.argv[2]);