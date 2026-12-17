import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { defaultHomepage } from "../shared/default-homepage.js";

const dataDirectory = path.resolve(process.cwd(), "server", "data");
const dataFile = path.join(dataDirectory, "homepage.json");
let memoryHomepage = null;

function mergeHomepage(saved = {}) {
  const homepage = { ...defaultHomepage, ...saved };
  const previousHeroColors = {
    heroBackgroundStart: "#f8f3ec",
    heroBackgroundMiddle: "#efe5d9",
    heroBackgroundEnd: "#dfc7aa"
  };
  for (const [key, previousColor] of Object.entries(previousHeroColors)) {
    if (saved?.[key] === previousColor) homepage[key] = defaultHomepage[key];
  }
  return homepage;
}

export async function getHomepage() {
  if (memoryHomepage) return { ...memoryHomepage };
  try {
    const saved = JSON.parse(await readFile(dataFile, "utf8"));
    memoryHomepage = mergeHomepage(saved);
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
