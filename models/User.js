const BaseModel = require("./BaseModel");
const { runQuery, runInsert } = require("../db");

class User extends BaseModel {
	constructor(id, name, email, password, role) {
		super(id);
		this.name = name;
		this.email = email;
		this.password = password;
		this.role = role;
	}

	static async authenticate(email, password) {
		const rows = await runQuery("SELECT * FROM users WHERE email=? AND password=?", [email, password]);
		if (rows.length > 0) {
			const u = rows[0];
			// Polymorphism/Factory pattern based on role
			if (u.role === "student") return new Student(u.id, u.name, u.email, u.password);
			if (u.role === "faculty") return new Faculty(u.id, u.name, u.email, u.password);
			if (u.role === "admin") return new Admin(u.id, u.name, u.email, u.password);
		}
		return null;
	}

	static async create(name, email, password, role) {
		await runInsert("INSERT INTO users VALUES(NULL,?,?,?,?)", [name, email, password, role]);
	}
}

class Student extends User {
	constructor(id, name, email, password) {
		super(id, name, email, password, "student");
	}
	canOrder() {
		return false;
	} // Encapsulating business logic based on role
}

class Faculty extends User {
	constructor(id, name, email, password) {
		super(id, name, email, password, "faculty");
	}
	canOrder() {
		return true;
	}
}

class Admin extends User {
	constructor(id, name, email, password) {
		super(id, name, email, password, "admin");
	}
	canOrder() {
		return true;
	}
}

module.exports = { User, Student, Faculty, Admin };
