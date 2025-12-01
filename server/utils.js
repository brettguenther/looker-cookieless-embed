const path = require("path");
const fs = require("fs").promises;

const CACHE_FILE = path.join(process.cwd(), "tmp.json");

async function getCache(key) {
  try {
    const data = await fs.readFile(CACHE_FILE, "utf8");
    const cache = JSON.parse(data);
    const value = cache[key];

    if (!value) {
      console.error("Cache not found", key);
      return;
    } else {
      if (value[1] > Date.now()) {
        return value[0];
      } else {
        console.error("Cache expired", key);
        return;
      }
    }
  } catch (error) {
    if (error.code === "ENOENT") {
      console.log("Cache file not found, creating new one");
      return;
    }
    console.error("Error reading cache:", error);
    return;
  }
}

async function setCache(key, value, ttl) {
  try {
    let cache = {};
    try {
      const data = await fs.readFile(CACHE_FILE, "utf8");
      cache = JSON.parse(data);
    } catch (error) {
      if (error.code !== "ENOENT") {
        console.error("Error reading existing cache:", error);
      }
    }

    cache[key] = [value, Date.now() + ttl * 1000];

    await fs.writeFile(CACHE_FILE, JSON.stringify(cache, null, 2));
  } catch (error) {
    console.error("Error writing cache:", error);
  }
}

module.exports = { getCache, setCache };
