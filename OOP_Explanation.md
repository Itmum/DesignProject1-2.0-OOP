# Object-Oriented Programming (OOP) in Our Project

### The Big Picture: What is OOP?

Imagine you are building a virtual university. If you write code normally (Procedural Programming), it is like a giant, messy recipe. You write: _"Take the user's name, check if they are a student, if they are a student check the food, save the food to the database..."_ It gets chaotic very fast.

**Object-Oriented Programming (OOP)** is a way of organizing code so it mimics the real world. Instead of a messy recipe, we create "digital blueprints" for things. We make a blueprint for a `User`, a blueprint for an `Event`, and a blueprint for `Food`. These blueprints interact with each other just like real people interact with real objects.

Here are the four pillars of OOP and exactly how your project uses them.

---

### 1. Classes and Objects (The Blueprints)

**The Concept:** A **Class** is a blueprint or a cookie-cutter. It is not a real thing; it just describes what a thing should look like. An **Object** is the actual cookie you cut out using that blueprint.

**How your project uses it:**
In your `models/User.js` file, we created a Class for a User.

```javascript
class User {
	constructor(id, name, email, password) {
		this.id = id;
		this.name = name;
		this.email = email;
		this.password = password;
	}
}
```
