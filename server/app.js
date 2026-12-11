import "dotenv/config";
import crypto from "node:crypto";
import express from "express";
import rateLimit from "express-rate-limit";
import jwt from "jsonwebtoken";
import { v2 as cloudinary } from "cloudinary";
import mongoose from "mongoose";
import multer from "multer";
import { seedProducts } from "../shared/seed-products.js";
import Product from "./models/Product.js";

const app = express();
const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
  fileFilter: (_request, file, callback) => {
    if (!file.mimetype.startsWith("image/")) {
      const error = new Error("Choose an image file.");
      error.status = 400;
      callback(error);
      return;
    }
    callback(null, true);
  }
});

app.set("trust proxy", 1);
app.use(express.json({ limit: "32kb" }));
app.use((request, _response, next) => {
  const path = request.query.path;
  if (typeof path === "string" && path) request.url = `/${path}`;
  next();
});

let connectionPromise;
let seedPromise;

async function connectToDatabase() {
  if (!process.env.MONGODB_URI) {
    const error = new Error("MongoDB is not configured. Set MONGODB_URI in your environment.");
    error.status = 503;
    throw error;
  }
  if (mongoose.connection.readyState === 1) return;
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGODB_URI)
      .then(() => undefined)
      .catch(error => {
        connectionPromise = null;
        throw error;
      });
  }
  await connectionPromise;
}

async function ensureSeedProducts() {
  if (!seedPromise) {
    seedPromise = (async () => {
      if (await Product.exists({})) return;
      await Product.insertMany(seedProducts.map((product, index) => ({
        ...product,
        position: index + 1
      })));
    })().catch(error => {
      seedPromise = null;
      throw error;
    });
  }
  await seedPromise;
}

function publicProduct(product) {
  return {
    id: product.publicId,
    name: product.name,
    category: product.category,
    price: product.price,
    oldPrice: product.oldPrice,
    rating: product.rating,
    reviews: product.reviews,
    badge: product.badge,
    imageUrl: product.imageUrl,
    color: product.color,
    icon: product.icon
  };
}

function hasRequiredCloudinaryConfig() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
}

function uploadProductImage(file) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      folder: "vintuna/products",
      resource_type: "image"
    }, (error, result) => {
      if (error) {
        reject(error);
        return;
      }
      if (!result?.secure_url) {
        reject(new Error("Cloudinary did not return an image URL."));
        return;
      }
      resolve(result.secure_url);
    });
    stream.end(file.buffer);
  });
}

function requireAdmin(request, response, next) {
  const token = request.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  if (!token || !process.env.JWT_SECRET) {
    response.status(401).json({ error: "Admin sign-in is required." });
    return;
  }
  try {
    const identity = jwt.verify(token, process.env.JWT_SECRET);
    if (!identity || typeof identity !== "object" || identity.role !== "admin") {
      response.status(401).json({ error: "Admin sign-in is required." });
      return;
    }
    next();
  } catch {
    response.status(401).json({ error: "Your admin session expired. Sign in again." });
  }
}

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many sign-in attempts. Please wait 15 minutes and try again." }
});

router.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

router.post("/auth/login", loginLimiter, (request, response, next) => {
  const password = request.body?.password;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  const signingSecret = process.env.JWT_SECRET;
  if (!expectedPassword || !signingSecret) {
    response.status(503).json({ error: "Admin sign-in is not configured on the server." });
    return;
  }
  if (typeof password !== "string") {
    response.status(400).json({ error: "Enter the admin password." });
    return;
  }

  const supplied = Buffer.from(password);
  const expected = Buffer.from(expectedPassword);
  const matches = supplied.length === expected.length && crypto.timingSafeEqual(supplied, expected);
  if (!matches) {
    response.status(401).json({ error: "Incorrect admin password." });
    return;
  }
  try {
    const token = jwt.sign({ role: "admin" }, signingSecret, { expiresIn: "8h" });
    response.json({ token });
  } catch (error) {
    next(error);
  }
});

router.get("/products", async (_request, response, next) => {
  try {
    await connectToDatabase();
    await ensureSeedProducts();
    const products = await Product.find().sort({ position: 1, createdAt: -1 }).lean();
    response.json(products.map(publicProduct));
  } catch (error) {
    next(error);
  }
});

router.post("/products", requireAdmin, upload.single("image"), async (request, response, next) => {
  try {
    const { name, category, price: rawPrice, oldPrice: rawOldPrice } = request.body;
    const price = Number(rawPrice);
    const oldPrice = rawOldPrice ? Number(rawOldPrice) : null;
    const allowedCategories = Product.schema.path("category").enumValues;

    if (typeof name !== "string" || !name.trim() || name.trim().length > 80) {
      response.status(400).json({ error: "Enter a product name with at most 80 characters." });
      return;
    }
    if (!allowedCategories.includes(category)) {
      response.status(400).json({ error: "Choose a valid product category." });
      return;
    }
    if (!Number.isSafeInteger(price) || price < 1) {
      response.status(400).json({ error: "Enter a valid product price." });
      return;
    }
    if (oldPrice !== null && (!Number.isSafeInteger(oldPrice) || oldPrice <= price)) {
      response.status(400).json({ error: "Original price must be greater than the sale price." });
      return;
    }
    if (!request.file) {
      response.status(400).json({ error: "Choose a product photo." });
      return;
    }
    if (!hasRequiredCloudinaryConfig()) {
      response.status(503).json({ error: "Product photo storage is not configured on the server." });
      return;
    }

    await connectToDatabase();
    const imageUrl = await uploadProductImage(request.file);
    const discount = oldPrice ? Math.round((oldPrice - price) / oldPrice * 100) : 0;
    const product = await Product.create({
      publicId: new mongoose.Types.ObjectId().toString(),
      name: name.trim(),
      category,
      price,
      oldPrice,
      rating: 0,
      reviews: 0,
      badge: discount > 0 ? `-${discount}%` : "",
      imageUrl,
      position: 0
    });
    response.status(201).json(publicProduct(product));
  } catch (error) {
    next(error);
  }
});

app.use("/api", router);
app.use("/", router);
app.use((error, _request, response, _next) => {
  if (error instanceof multer.MulterError) {
    const message = error.code === "LIMIT_FILE_SIZE"
      ? "Choose an image smaller than 3 MB."
      : "Could not process the uploaded image.";
    response.status(400).json({ error: message });
    return;
  }
  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) console.error("API request failed:", error.message);
  response.status(status).json({
    error: status === 500 ? "The request could not be completed. Please try again." : error.message
  });
});

export default app;
