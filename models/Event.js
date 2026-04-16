const { runQuery, runInsert } = require("../db");

class Event {
	static async create(userId, title, dept, location, date, start, end, description, requestDate) {
		return await runInsert("INSERT INTO events VALUES(NULL,?,?,?,?,?,?,?,?,?,?)", [
			userId,
			title,
			dept,
			location,
			date,
			start,
			end,
			description,
			"pending",
			requestDate,
		]);
	}

	static async getApproved(limit = null) {
		let sql = "SELECT * FROM events WHERE status='approved' ORDER BY id DESC";
		if (limit) sql += ` LIMIT ${limit}`;
		return await runQuery(sql);
	}

	static async getPending() {
		return await runQuery(`
            SELECT events.*, users.name as userName 
            FROM events JOIN users ON events.userId = users.id 
            WHERE events.status='pending'`);
	}

	static async getByUser(userId) {
		return await runQuery("SELECT * FROM events WHERE userId=? ORDER BY id DESC", [userId]);
	}

	static async updateStatus(id, status) {
		return await runQuery("UPDATE events SET status=? WHERE id=?", [status, id]);
	}

	static async checkConflict(date) {
		return await runQuery("SELECT * FROM events WHERE date=? AND status ='approved'", [date]);
	}
}
module.exports = Event;
