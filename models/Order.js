const { runQuery, runInsert } = require("../db");

class Order {
	static async create(userId, itemId, room, description, orderTime) {
		return await runInsert("INSERT INTO orders VALUES(NULL,?,?,?,?,?,?,?)", [
			userId,
			itemId,
			room,
			description,
			"pending",
			orderTime,
			"Not Delivered Yet",
		]);
	}

	static async updateStatus(id, status, deliverTime = null) {
		if (status === "sent") {
			return await runQuery("UPDATE orders SET status=?, deliverTime=? WHERE id=?", [status, deliverTime, id]);
		}
		return await runQuery("UPDATE orders SET status=? WHERE id=?", [status, id]);
	}

	static async getByUser(userId) {
		return await runQuery(
			`
            SELECT orders.*, menu.name as foodName 
            FROM orders JOIN menu ON orders.itemId = menu.id 
            WHERE orders.userId=? ORDER BY orders.id DESC`,
			[userId],
		);
	}

	static async getLiveOrders() {
		return await runQuery(`
            SELECT orders.*, menu.name as foodName, users.name as userName 
            FROM orders JOIN menu ON orders.itemId = menu.id JOIN users ON orders.userId = users.id 
            WHERE orders.status IN ('pending', 'cooking')`);
	}

	static async getHistoryOrders() {
		return await runQuery(`
            SELECT orders.*, menu.name as foodName, users.name as userName 
            FROM orders JOIN menu ON orders.itemId = menu.id JOIN users ON orders.userId = users.id 
            WHERE orders.status IN ('sent', 'rejected') ORDER BY orders.id DESC LIMIT 20`);
	}
}
module.exports = Order;
