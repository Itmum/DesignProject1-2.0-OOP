const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("./database.db");

db.serialize(() => {
	db.run(`CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT, email TEXT, password TEXT, role TEXT)`);
	db.run(
		`CREATE TABLE IF NOT EXISTS menu(id INTEGER PRIMARY KEY, name TEXT, category TEXT, price REAL, calories INTEGER, ingredients TEXT, image TEXT, rating REAL DEFAULT 0)`,
	);

	// Updated orders table (orderTime and deliverTime)
	db.run(
		`CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY, userId INTEGER, itemId INTEGER, room TEXT, description TEXT, status TEXT, orderTime TEXT, deliverTime TEXT)`,
	);

	// Updated events table (requestDate added)
	db.run(
		`CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY, userId INTEGER, title TEXT, dept TEXT, location TEXT, date TEXT, start TEXT, end TEXT, description TEXT, status TEXT, requestDate TEXT)`,
	);

	db.run(`CREATE TABLE IF NOT EXISTS feedbacks(id INTEGER PRIMARY KEY, userId INTEGER, message TEXT, date TEXT)`);
});

const runQuery = (sql, params = []) => {
	return new Promise((resolve, reject) => {
		db.all(sql, params, (err, rows) => {
			if (err) reject(err);
			else resolve(rows);
		});
	});
};

const runInsert = (sql, params = []) => {
	return new Promise((resolve, reject) => {
		db.run(sql, params, function (err) {
			if (err) reject(err);
			else resolve(this.lastID);
		});
	});
};

module.exports = { db, runQuery, runInsert };
