import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { defaultHomepage } from "../shared/default-homepage.js";

const dataDirectory = path.resolve(process.cwd(), "server", "data");
const dataFile = path.join(dataDirectory, "homepage.json");

export async function getHomepage() {
  await mkdir(dataDirectory, { recursive: true });
  try {
    const saved = JSON.parse(await readFile(dataFile, "utf8"));
    return { ...defaultHomepage, ...saved };
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    await writeFile(dataFile, JSON.stringify(defaultHomepage, null, 2));
    return { ...defaultHomepage };
  }
}

export async function saveHomepage(homepage) {
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(dataFile, JSON.stringify(homepage, null, 2));
  return homepage;
}
