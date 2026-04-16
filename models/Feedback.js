const { runQuery, runInsert } = require("../db");

class Feedback {
	static async create(userId, message, date) {
		return await runInsert("INSERT INTO feedbacks VALUES(NULL,?,?,?)", [userId, message, date]);
	}

	static async getRecent(limit = 5) {
		return await runQuery(`SELECT * FROM feedbacks ORDER BY id DESC LIMIT ${limit}`);
	}
}
module.exports = Feedback;
