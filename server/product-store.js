import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { seedProducts } from "../shared/seed-products.js";

const dataDirectory = path.resolve(process.cwd(), "server", "data");
const dataFile = path.join(dataDirectory, "products.json");
let memoryProducts = null;

async function ensureStore() {
  if (memoryProducts) return;
  try {
    memoryProducts = JSON.parse(await readFile(dataFile, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT" && error.code !== "EACCES" && error.code !== "EROFS") throw error;
    memoryProducts = seedProducts.map(product => ({ ...product }));
  }
}

export async function getProducts() {
  await ensureStore();
  const products = memoryProducts;
  return [...products].sort((a, b) => (a.position || 0) - (b.position || 0));
}

export async function saveProduct(product) {
  const products = await getProducts();
  const existingIndex = products.findIndex(item => item.publicId === product.publicId);
  if (existingIndex >= 0) products[existingIndex] = product;
  else products.unshift(product);
  memoryProducts = products;
  try {
    await mkdir(dataDirectory, { recursive: true });
    await writeFile(dataFile, JSON.stringify(products, null, 2));
  } catch (error) {
    if (error.code !== "ENOENT" && error.code !== "EACCES" && error.code !== "EROFS") throw error;
  }
  return product;
}

export async function deleteProduct(publicId) {
  const products = await getProducts();
  const nextProducts = products.filter(item => item.publicId !== publicId);
  memoryProducts = nextProducts;
  try {
    await mkdir(dataDirectory, { recursive: true });
    await writeFile(dataFile, JSON.stringify(nextProducts, null, 2));
  } catch (error) {
    if (error.code !== "ENOENT" && error.code !== "EACCES" && error.code !== "EROFS") throw error;
  }
  return nextProducts.length !== products.length;
}
