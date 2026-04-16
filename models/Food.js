const { runQuery, runInsert } = require("../db");

class Food {
	static async getAll(category = "All") {
		if (category === "All") return await runQuery("SELECT * FROM menu");
		return await runQuery("SELECT * FROM menu WHERE category=?", [category]);
	}

	static async create(name, category, price, calories, ingredients, image) {
		return await runInsert("INSERT INTO menu VALUES(NULL,?,?,?,?,?,?, 5.0)", [name, category, price, calories, ingredients, image]);
	}

	static async delete(id) {
		return await runQuery("DELETE FROM menu WHERE id=?", [id]);
	}
}
module.exports = Food;
