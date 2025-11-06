const express = require("express");
const router = express.Router();
const { Product } = require("../model/productModel");
const jwt = require("jsonwebtoken");
require("dotenv").config();
const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey123";
const multer = require("multer");
const fs = require("fs");

//image multer

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Make sure this folder exists
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    // Check if file already exists
    // const filePath = path.join("uploads", file.originalname);
    // if (fs.existsSync(filePath)) {
    //   return cb(new Error("File already exists"), null);
    // }
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

//GET

// router.get("/product", async (req, res) => {
//     try{
//         const product = await Product.findAll();
//         res.json(product);

//     } catch (error){
//         console.error(error);
//         res.status(500).json({error: "Failed to fetch users"});
//     }
// });

router.get("/product/:id", async (req, res) => {
  const user = await Product.findByPk(req.params.id);
  res.json(user);
});

//POST

// router.post("/product", async (req, res) => {
//   const user = await Product.create(req.body);
//   res.json(user);
// });

// Assuming you already have `upload` from multer config
router.post("/product", upload.single("image"), async (req, res, next) => {
  try {
    // Create product with both req.body fields and uploaded image filename
    console.log(req.file.filename)
    const product = await Product.create({
      ...req.body,
      image: req.file ? req.file.filename : null,
    });

    res.json(product);
  } catch (err) {
    next(err); // Pass error to centralized error handler
  }
});

// router.post("/image2", upload.single("image"), async (req, res, next) => {
//   try {
//     const image = await Imagess2.create({ image: req.file.filename });
//     res.json(image);
//   } catch (err) {
//     next(err); // Let your centralized error handler catch this
//   }
// });

//PUT/ UPDATE
router.put("/product/:id", async (req, res) => {
  const user = await Product.findByPk(req.params.id);
  if (user) {
    await user.update(req.body);
    res.json(user);
  } else {
    res.status(404).json({ message: "User not found" });
  }
});

//DELETE

router.delete("/product/:id", async (req, res) => {
  const user = await Product.findByPk(req.params.id);
  if (user) {
    await user.destroy();
    res.json({ message: "User deleted" });
  } else {
    res.status(404).json({ message: "User not found" });
  }
});

function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) {
    return res.status(401).json({ error: "No token provided" });
  }
  const token = authHeader.split(" ")[1]; // Remove "Bearer"
  if (!token) {
    return res.status(401).json({ error: "Token missing" });
  }
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: "Invalid token" });
    }
    req.user = decoded; // attach decoded data to request
    next();
  });
}
//Token verification:
// Route: show published products if admin
router.get("/products", verifyToken, async (req, res) => {
  try {
    let products;
    console.log(req.user.username);
    if (req.user.is_admin) {
      // Admin sees all published products
      products = await Product.findAll();
    } else {
      // Non-admin sees only their own published products (example)
      products = await Product.findAll({
        where: { is_published: true },
      });
    }
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



router.delete("/product/:id", async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });

    // Delete image from folder
    deleteImageFile(product.image);

    await product.destroy();
    res.json({ message: "Product and its image deleted successfully" });
  } catch (err) {
    next(err);
  }
});


module.exports = router;
