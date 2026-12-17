import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import express from "express";
import rateLimit from "express-rate-limit";
import jwt from "jsonwebtoken";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { defaultHomepage } from "../shared/default-homepage.js";
import { getHomepage, saveHomepage } from "./homepage-store.js";
import { deleteProduct, getProducts, saveProduct } from "./product-store.js";

dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.env") });

const app = express();
const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024, files: 5 },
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

function publicProduct(product) {
  const imageUrls = Array.isArray(product.imageUrls)
    ? product.imageUrls.filter(Boolean)
    : (product.imageUrl ? [product.imageUrl] : []);
  return {
    id: product.publicId,
    name: product.name,
    category: product.category,
    description: product.description || "",
    price: product.price,
    oldPrice: product.oldPrice,
    rating: product.rating || 0,
    reviews: product.reviews || 0,
    badge: product.badge || "",
    imageUrl: imageUrls[0] || "",
    imageUrls,
    colors: Array.isArray(product.colors) ? product.colors : [],
    color: product.color || "#d5bbb0",
    icon: product.icon || "✦"
  };
}

function requireAdmin(request, response, next) {
  const token = request.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  if (!token || !process.env.JWT_SECRET) {
    response.status(401).json({ error: "Admin sign-in is required." });
    return;
  }
  try {
    const identity = jwt.verify(token, process.env.JWT_SECRET);
    if (!identity || identity.role !== "admin") {
      response.status(401).json({ error: "Admin sign-in is required." });
      return;
    }
    next();
  } catch {
    response.status(401).json({ error: "Your admin session expired. Sign in again." });
  }
}

function hasCloudinaryConfig() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
}

async function uploadImage(file, folder, transformations = {}) {
  if (!hasCloudinaryConfig()) {
    if (file.size > 3 * 1024 * 1024) {
      const error = new Error("Choose an image smaller than 3 MB.");
      error.status = 400;
      throw error;
    }
    return `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      folder,
      resource_type: "image"
    }, (error, result) => {
      if (error) reject(error);
      else if (result?.secure_url && result?.public_id) {
        resolve(cloudinary.url(result.public_id, {
          secure: true,
          version: result.version,
          fetch_format: "auto",
          quality: "auto",
          ...transformations
        }));
      }
      else reject(new Error("Cloudinary did not return an image URL."));
    });
    stream.end(file.buffer);
  });
}

async function uploadProductImage(file) {
  return uploadImage(file, "vintuna/products", {
    crop: "auto",
    gravity: "auto",
    width: 500,
    height: 500
  });
}

function validateHomepage(body, existing) {
  const homepage = { ...defaultHomepage, ...existing };
  const colorFields = new Set([
    "heroBackgroundStart", "heroBackgroundMiddle", "heroBackgroundEnd",
    "siteBackground", "headerBackground", "accentColor", "dealBackground",
    "categoryTileBackground", "footerBackground"
  ]);
  for (const [key, value] of Object.entries(body)) {
    if (!Object.hasOwn(defaultHomepage, key) || key === "logoUrl" || key === "heroArtUrl") continue;
    if (typeof value !== "string" || value.length > 2000) {
      return { error: `Invalid value for ${key}.` };
    }
    if (colorFields.has(key) && !/^#[0-9a-f]{6}$/i.test(value)) {
      return { error: `Choose a valid color for ${key}.` };
    }
    homepage[key] = value.trim();
  }
  const phoneDigits = homepage.phoneNumber.replace(/\D/g, "");
  if (phoneDigits.length < 8 || phoneDigits.length > 15) {
    return { error: "Enter a valid contact number with 8 to 15 digits." };
  }
  return { value: homepage };
}

function validateProduct(body, existing = null) {
  const name = String(body.name || existing?.name || "").trim();
  const category = String(body.category || existing?.category || "");
  const description = String(body.description ?? existing?.description ?? "").trim();
  const price = Number(body.price ?? existing?.price);
  const oldPrice = body.oldPrice ? Number(body.oldPrice) : (existing?.oldPrice ?? null);
  const color = String(body.color || existing?.color || "#d5bbb0");
  const colors = String(body.colors ?? existing?.colors?.join(", ") ?? "")
    .split(",")
    .map(value => value.trim())
    .filter(Boolean)
    .slice(0, 12);
  const allowedCategories = ["Watches", "Eyewear", "Cosmetics", "Purses", "Belts", "Jewelry", "Combo Packs"];

  if (!name || name.length > 80) return { error: "Enter a product name with at most 80 characters." };
  if (!allowedCategories.includes(category)) return { error: "Choose a valid product category." };
  if (description.length > 500) return { error: "Keep the description to 500 characters or less." };
  if (!Number.isSafeInteger(price) || price < 1) return { error: "Enter a valid product price." };
  if (oldPrice !== null && (!Number.isSafeInteger(oldPrice) || oldPrice <= price)) {
    return { error: "Original price must be greater than the sale price." };
  }
  if (!/^#[0-9a-f]{6}$/i.test(color)) return { error: "Choose a valid six-digit hex color." };
  if (colors.length > 12) return { error: "Choose at most 12 available colors." };
  return { value: { name, category, description, price, oldPrice, color, colors } };
}

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many sign-in attempts. Please wait 15 minutes and try again." }
});

router.get("/health", (_request, response) => response.json({ status: "ok" }));

router.get("/products", async (_request, response, next) => {
  try {
    const products = await getProducts();
    response.json(products.map(publicProduct));
  } catch (error) {
    next(error);
  }
});

router.get("/homepage", async (_request, response, next) => {
  try {
    response.json(await getHomepage());
  } catch (error) {
    next(error);
  }
});

router.post("/auth/login", loginLimiter, (request, response) => {
  const password = request.body?.password;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedPassword || !process.env.JWT_SECRET) {
    response.status(503).json({ error: "Admin sign-in is not configured on the server." });
    return;
  }
  if (typeof password !== "string") {
    response.status(400).json({ error: "Enter the admin password." });
    return;
  }
  const supplied = Buffer.from(password);
  const expected = Buffer.from(expectedPassword);
  if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
    response.status(401).json({ error: "Incorrect admin password." });
    return;
  }
  response.json({ token: jwt.sign({ role: "admin" }, process.env.JWT_SECRET, { expiresIn: "8h" }) });
});

router.put("/homepage", requireAdmin, upload.fields([
  { name: "logoImage", maxCount: 1 },
  { name: "heroImage", maxCount: 1 }
]), async (request, response, next) => {
  try {
    const existing = await getHomepage();
    const validation = validateHomepage(request.body, existing);
    if (validation.error) {
      response.status(400).json({ error: validation.error });
      return;
    }
    const files = request.files || {};
    if (request.body.clearLogoImage === "true") validation.value.logoUrl = "";
    if (request.body.clearHeroImage === "true") validation.value.heroArtUrl = "";
    if (files.logoImage?.[0]) {
      validation.value.logoUrl = await uploadImage(files.logoImage[0], "vintuna/branding");
    }
    if (files.heroImage?.[0]) {
      validation.value.heroArtUrl = await uploadImage(files.heroImage[0], "vintuna/branding");
    }
    const homepage = await saveHomepage(validation.value);
    response.json(homepage);
  } catch (error) {
    next(error);
  }
});

router.post("/products", requireAdmin, upload.array("images", 5), async (request, response, next) => {
  try {
    const validation = validateProduct(request.body);
    if (validation.error) {
      response.status(400).json({ error: validation.error });
      return;
    }
    if (!request.files?.length) {
      response.status(400).json({ error: "Choose at least one product photo." });
      return;
    }
    const imageUrls = await Promise.all(request.files.map(file => uploadProductImage(file)));
    const imageUrl = imageUrls[0];
    const oldPrice = validation.value.oldPrice;
    const discount = oldPrice ? Math.round((oldPrice - validation.value.price) / oldPrice * 100) : 0;
    const product = {
      publicId: crypto.randomUUID(),
      ...validation.value,
      rating: 0,
      reviews: 0,
      badge: discount > 0 ? `-${discount}%` : "",
      imageUrl,
      imageUrls,
      icon: "✦",
      position: Date.now()
    };
    await saveProduct(product);
    response.status(201).json(publicProduct(product));
  } catch (error) {
    next(error);
  }
});

router.put("/products/:id", requireAdmin, upload.array("images", 5), async (request, response, next) => {
  try {
    const products = await getProducts();
    const existing = products.find(item => item.publicId === request.params.id);
    if (!existing) {
      response.status(404).json({ error: "Product not found." });
      return;
    }
    const validation = validateProduct(request.body, existing);
    if (validation.error) {
      response.status(400).json({ error: validation.error });
      return;
    }
    const oldPrice = validation.value.oldPrice;
    const discount = oldPrice ? Math.round((oldPrice - validation.value.price) / oldPrice * 100) : 0;
    const newImageUrls = request.files?.length
      ? await Promise.all(request.files.map(file => uploadProductImage(file)))
      : null;
    const existingImageUrls = Array.isArray(existing.imageUrls)
      ? existing.imageUrls.filter(Boolean)
      : (existing.imageUrl ? [existing.imageUrl] : []);
    const imageUrls = newImageUrls || existingImageUrls;
    const product = {
      ...existing,
      ...validation.value,
      badge: discount > 0 ? `-${discount}%` : "",
      imageUrl: imageUrls[0] || "",
      imageUrls
    };
    await saveProduct(product);
    response.json(publicProduct(product));
  } catch (error) {
    next(error);
  }
});

router.delete("/products/:id", requireAdmin, async (request, response, next) => {
  try {
    const deleted = await deleteProduct(request.params.id);
    if (!deleted) {
      response.status(404).json({ error: "Product not found." });
      return;
    }
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use("/api", router);
app.use("/", router);
app.use((error, _request, response, _next) => {
  if (error instanceof multer.MulterError) {
    response.status(400).json({ error: error.code === "LIMIT_FILE_SIZE" ? "Choose an image smaller than 3 MB." : "Could not process the uploaded image." });
    return;
  }
  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) console.error("API request failed:", error.message);
  response.status(status).json({ error: status === 500 ? "The request could not be completed. Please try again." : error.message });
});

export default app;
