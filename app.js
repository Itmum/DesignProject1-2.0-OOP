const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");

// IMPORT ALL CLASSES (This represents our OOP Models)
const { User, Student, Faculty, Admin } = require("./models/User");
const Food = require("./models/Food");
const Order = require("./models/Order");
const Event = require("./models/Event");
const Feedback = require("./models/Feedback");

const app = express();
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({ secret: "oop_secret", resave: false, saveUninitialized: true }));
app.use(express.static("public"));

// Auth Middleware (Polymorphic Factory)
function auth(req, res, next) {
	if (!req.session.user) return res.redirect("/login");
	const u = req.session.user;
	if (!(u instanceof User)) {
		if (u.role === "student") req.session.user = new Student(u.id, u.name, u.email, u.password);
		else if (u.role === "faculty") req.session.user = new Faculty(u.id, u.name, u.email, u.password);
		else if (u.role === "admin") req.session.user = new Admin(u.id, u.name, u.email, u.password);
	}
	next();
}

// Global Date Formatter Helper
function getCurrentFormattedDate() {
	return new Date().toLocaleString("en-US", {
		day: "numeric",
		month: "numeric",
		year: "numeric",
		hour: "numeric",
		minute: "2-digit",
		second: "2-digit",
		hour12: true,
	});
}

// Helper to convert HTML 24hr time input to 12hr format before saving
function formatTimeInput(timeStr) {
	return new Date("1970-01-01T" + timeStr).toLocaleTimeString("en-US", {
		hour: "numeric",
		minute: "2-digit",
		hour12: true,
	});
}

// Auth Routes
app.get("/login", (req, res) => res.render("login"));
app.post("/login", async (req, res) => {
	const user = await User.authenticate(req.body.email, req.body.password);
	if (user) {
		req.session.user = user;
		res.redirect("/");
	} else res.send("Login Failed. <a href='/login'>Try again</a>");
});

app.get("/signup", (req, res) => res.render("signup"));
app.post("/signup", async (req, res) => {
	await User.create(req.body.name, req.body.email, req.body.password, req.body.role);
	res.redirect("/login");
});
app.get("/logout", (req, res) => {
	req.session.destroy();
	res.redirect("/login");
});

// Home Route
app.get("/", auth, async (req, res) => {
	const category = req.query.category || "All";
	const menu = await Food.getAll(category);
	const events = await Event.getApproved(4);
	const feedbacks = await Feedback.getRecent(5);
	res.render("home", { menu, events, feedbacks, user: req.session.user, currentCategory: category });
});

// Admin Food Routes
app.post("/add-food", auth, async (req, res) => {
	if (req.session.user.role !== "admin") return res.status(403).send("Forbidden");
	const { name, category, price, calories, ingredients, image } = req.body;
	await Food.create(name, category, price, calories, ingredients, image);
	res.redirect("/");
});
app.post("/delete-food/:id", auth, async (req, res) => {
	if (req.session.user.role !== "admin") return res.status(403).send("Forbidden");
	await Food.delete(req.params.id);
	res.redirect("/");
});

// Ordering Food
app.post("/order", auth, async (req, res) => {
	// GOOD OOP: Using Polymorphism to check if user can order instead of checking strings
	if (!req.session.user.canOrder()) return res.status(403).send("Students cannot order");
	const { itemId, room, description } = req.body;
	await Order.create(req.session.user.id, itemId, room, description, getCurrentFormattedDate());
	res.redirect("/profile");
});

// Event Routes
app.get("/events", auth, async (req, res) => {
	const events = await Event.getApproved();
	res.render("events", { events, user: req.session.user });
});
app.get("/book", auth, (req, res) => res.render("book", { user: req.session.user, error: null }));

// Book Hall
app.post("/book", auth, async (req, res) => {
	const { title, dept, location, date, start, end, description } = req.body;

	// --- THE EASY WAY: Get today's local date as YYYY-MM-DD ---
	const now = new Date();
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, "0"); // padStart ensures "04" instead of "4"
	const day = String(now.getDate()).padStart(2, "0");
	const todayLocal = `${year}-${month}-${day}`;

	// Compare the two strings directly!
	if (date < todayLocal) {
		return res.render("book", { user: req.session.user, error: "Cannot book in the past." });
	}

	// --- CONFLICT CHECK ---
	const conflicts = await Event.checkConflict(date);
	if (conflicts.length > 0) {
		return res.render("book", { user: req.session.user, error: "An approved event already exists on this date. Please choose another day." });
	}

	// Format start and end times to 12hr AM/PM BEFORE saving to database
	const formattedStart = formatTimeInput(start);
	const formattedEnd = formatTimeInput(end);

	// Save using your pretty date formatter
	await Event.create(req.session.user.id, title, dept, location, date, formattedStart, formattedEnd, description, getCurrentFormattedDate());
	res.redirect("/profile");
});

// Profile Route
app.get("/profile", auth, async (req, res) => {
	const orders = await Order.getByUser(req.session.user.id);
	const events = await Event.getByUser(req.session.user.id);
	res.render("profile", { orders, events, user: req.session.user });
});

// Admin Dashboard Routes
app.get("/admin", auth, async (req, res) => {
	if (req.session.user.role !== "admin") return res.redirect("/");
	const activeTab = req.query.tab || "events";
	const pendingEvents = await Event.getPending();
	const liveOrders = await Order.getLiveOrders();
	const historyOrders = await Order.getHistoryOrders();
	res.render("admin", { pendingEvents, liveOrders, historyOrders, user: req.session.user, activeTab });
});
app.post("/admin/order/:id", auth, async (req, res) => {
	await Order.updateStatus(req.params.id, req.body.status, getCurrentFormattedDate());
	res.redirect("/admin?tab=orders");
});
app.post("/admin/event/:id", auth, async (req, res) => {
	await Event.updateStatus(req.params.id, req.body.status);
	res.redirect("/admin?tab=events");
});

// Feedback
app.post("/feedback", auth, async (req, res) => {
	// Use the new formatter here
	await Feedback.create(req.session.user.id, req.body.message, getCurrentFormattedDate());
	res.redirect("/");
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
