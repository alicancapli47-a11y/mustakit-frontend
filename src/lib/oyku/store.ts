import fs from "fs";
import os from "os";
import path from "path";
import { OykuStore } from "@/types/oyku";
import { getOykuSeedData } from "./seed";

const IS_VERCEL = Boolean(process.env.VERCEL);
const DATA_DIR = IS_VERCEL
  ? path.join(os.tmpdir(), "oyku-sanat-demo")
  : path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "oyku-store.json");

let memoryStore: OykuStore | null = null;

function ensureStoreExists(): OykuStore {
  if (memoryStore) return memoryStore;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const seed = getOykuSeedData();
      fs.writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2), "utf-8");
      memoryStore = seed;
      return seed;
    }
    const raw = fs.readFileSync(STORE_PATH, "utf-8");
    memoryStore = JSON.parse(raw) as OykuStore;
    return memoryStore;
  } catch {
    const seed = getOykuSeedData();
    memoryStore = seed;
    return seed;
  }
}

export function readOykuStore(): OykuStore {
  if (!IS_VERCEL) {
    try {
      if (fs.existsSync(STORE_PATH)) {
        const raw = fs.readFileSync(STORE_PATH, "utf-8");
        memoryStore = JSON.parse(raw) as OykuStore;
        return memoryStore;
      }
    } catch {
      // fall through
    }
  }
  return ensureStoreExists();
}

export function writeOykuStore(store: OykuStore): void {
  memoryStore = store;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), "utf-8");
  } catch {
    // Keep in-memory state if filesystem is unavailable
  }
}

export function resetOykuStore(): OykuStore {
  const seed = getOykuSeedData();
  writeOykuStore(seed);
  return seed;
}
