const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const Product = require("./models/Product");
const Cart = require("./models/Cart");
const User = require("./models/User");

const app = express();

app.use(cors());
app.use(express.json());

// ---------------- MONGODB ----------------
mongoose.connect("mongodb://localhost:27017/ecommerce")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

// ---------------- HOME ----------------
app.get("/", (req, res) => {
  res.send("Backend Running");
});

// ---------------- PRODUCTS ----------------

// GET PRODUCTS
app.get("/products", async (req, res) => {
  const products = await Product.find();
  res.send(products);
});

// ADD PRODUCT
app.post("/products", async (req, res) => {
  const product = new Product(req.body);
  await product.save();
  res.send(product);
});

// ---------------- REGISTER ----------------
app.post("/register", async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    const user = new User({
      username: req.body.username,
      password: hashedPassword
    });

    await user.save();

    res.send("User registered");
  } catch (err) {
    res.status(500).send(err);
  }
});

// ---------------- LOGIN ----------------
app.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({
      username: req.body.username
    });

    if (!user) {
      return res.status(400).send("User not found");
    }

    const isMatch = await bcrypt.compare(
      req.body.password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).send("Wrong password");
    }

    const token = jwt.sign(
      {
        id: user._id,
        username: user.username
      },
      "secretkey"
    );

    res.json({
      token,
      user
    });

  } catch (err) {
    res.status(500).send(err);
  }
});

// ---------------- CART ----------------

// GET USER CART
app.get("/cart/:userId", async (req, res) => {
  const items = await Cart.find({
    userId: req.params.userId
  });

  res.send(items);
});

// ADD TO CART
app.post("/cart", async (req, res) => {
  const item = new Cart(req.body);

  await item.save();

  res.send(item);
});

// DELETE FROM CART
app.delete("/cart/:id", async (req, res) => {
  await Cart.findByIdAndDelete(req.params.id);

  res.send("Deleted");
});

// ---------------- START SERVER ----------------
app.listen(5000, () => {
  console.log("Server running on port 5000");
});