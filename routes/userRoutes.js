const express = require("express");
const router = express.Router();
const { User } = require("../model/userModel");
const bcrypt = require("bcryptjs");
require("dotenv").config();
const jwt = require("jsonwebtoken");
// GET
// Getting Data for user (show all data)
router.get("/users", async (req, res) => {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

router.get("/users/:id", async (req, res) => {
  const user = await User.findByPk(req.params.id);
  res.json(user);
});

// POST
// Make user not admin
router.post("/users", async (req, res) => {
  try {
    const { password, ...otherData } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      ...otherData,
      password: hashedPassword,
      is_admin: false,
    });

    const { password: _, ...userWithoutPassword } = user.toJSON();
    res.json(userWithoutPassword);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Failed to creaFte user" });
  }
});

//Make user admin
router.post("/users_admin", async (req, res) => {
  try {
    const { password, ...otherData } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      ...otherData,
      password: hashedPassword,
      is_admin: true,
    });

    const { password: _, ...userWithoutPassword } = user.toJSON();
    res.json(userWithoutPassword);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Failed to create user" });
  }
});

//Update user by ID
router.put("/users/:id", async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (user) {
    await user.update(req.body);
    res.json(user);
  } else {
    res.status(404).json({ message: "User not found" });
  }
});

router.post("/loginwithshow", async (req, res) => {
  const { username, password } = req.body;

  console.log(process.env.JWT_SECRET);

  try {
    const user = await User.findOne({ where: { username } });

    if (!user) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    console.log(
      "Stored password hash:",
      user.password,
      "               ",
      user.is_admin
    );

    // 2. Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    // 3. Create JWT

    // 4. Get data depending on admin status
    let data;
    if (user.is_admin) {
      // Admin → show all users
      data = await User.findAll({
        attributes: { exclude: ["password"] }, // hide passwords
      });
    } else {
      // Normal user → show only their own data
      data = await User.findOne({
        where: { id: user.id },
        attributes: { exclude: ["password"] },
      });
    }
    console.log(data);

    // 5. Send response
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Login failed" });
  }
});


//routes for login with token

router.post("/login", async (req, res) => {

  const { username, password } = req.body;


  try {
    // Find user by username
    const user = await User.findOne({ where: { username } });

    console.log(user.username);

    if (!user) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    console.log("Stored password hash:", user.password);

    // Compare password (plain vs hashed)
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    

    // Create JWT
    const token = jwt.sign(
      { id: user.id, username: user.username, is_admin: user.is_admin },
      process.env.JWT_SECRET || "defaultsecret",
      { expiresIn: "1h" }
    );

    res.json({ token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Login failed" });
  }
});



module.exports = router;
