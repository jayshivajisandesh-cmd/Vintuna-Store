import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { seedProducts } from "../shared/seed-products.js";

const dataDirectory = path.resolve(process.cwd(), "server", "data");
const dataFile = path.join(dataDirectory, "products.json");

async function ensureStore() {
  await mkdir(dataDirectory, { recursive: true });
  try {
    await readFile(dataFile, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    await writeFile(dataFile, JSON.stringify(seedProducts, null, 2));
  }
}

export async function getProducts() {
  await ensureStore();
  const products = JSON.parse(await readFile(dataFile, "utf8"));
  return [...products].sort((a, b) => (a.position || 0) - (b.position || 0));
}

export async function saveProduct(product) {
  const products = await getProducts();
  const existingIndex = products.findIndex(item => item.publicId === product.publicId);
  if (existingIndex >= 0) products[existingIndex] = product;
  else products.unshift(product);
  await writeFile(dataFile, JSON.stringify(products, null, 2));
  return product;
}

export async function deleteProduct(publicId) {
  const products = await getProducts();
  const nextProducts = products.filter(item => item.publicId !== publicId);
  await writeFile(dataFile, JSON.stringify(nextProducts, null, 2));
  return nextProducts.length !== products.length;
}
