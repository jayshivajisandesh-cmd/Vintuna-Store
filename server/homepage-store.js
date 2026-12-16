import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { defaultHomepage } from "../shared/default-homepage.js";

const dataDirectory = path.resolve(process.cwd(), "server", "data");
const dataFile = path.join(dataDirectory, "homepage.json");
let memoryHomepage = null;

export async function getHomepage() {
  if (memoryHomepage) return { ...memoryHomepage };
  try {
    const saved = JSON.parse(await readFile(dataFile, "utf8"));
    memoryHomepage = { ...defaultHomepage, ...saved };
    return { ...memoryHomepage };
  } catch (error) {
    if (error.code !== "ENOENT" && error.code !== "EACCES" && error.code !== "EROFS") throw error;
    memoryHomepage = { ...defaultHomepage };
    return { ...memoryHomepage };
  }
}

export async function saveHomepage(homepage) {
  memoryHomepage = homepage;
  try {
    await mkdir(dataDirectory, { recursive: true });
    await writeFile(dataFile, JSON.stringify(homepage, null, 2));
  } catch (error) {
    if (error.code !== "ENOENT" && error.code !== "EACCES" && error.code !== "EROFS") throw error;
  }
  return { ...homepage };
}
