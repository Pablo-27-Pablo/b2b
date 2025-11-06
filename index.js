const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
require("dotenv").config();

const sequelize = require("./database/database");
const userRoutes = require("./routes/userRoutes");
const productRoutes = require("./routes/productRoutes")

const app = express();
const port = 3003;

// Allowed origins
const allowedOrigins = ["http://localhost"];

// CORS setup
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // Allow server-to-server requests
    const isAllowed = allowedOrigins.includes(origin.replace(/\/$/, ""));
    isAllowed ? callback(null, true) : callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
};

// Middleware
app.use(cors(corsOptions));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(express.json());

// Routes
app.use(userRoutes);
app.use(productRoutes);

// Database + Server start
sequelize.sync()
  .then(() => {
    app.listen(port, () => {
      console.log(`✅ Server listening on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("❌ Failed to sync database:", err);
  });
