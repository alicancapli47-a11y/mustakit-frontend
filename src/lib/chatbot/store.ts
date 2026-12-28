import fs from "fs";
import os from "os";
import path from "path";
import { AppStore } from "@/types/chatbot";
import { getSeedData } from "./seed";

const IS_VERCEL = Boolean(process.env.VERCEL);
const DATA_DIR = IS_VERCEL
  ? path.join(os.tmpdir(), "emlak-ai-crm")
  : path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

let memoryStore: AppStore | null = null;

function ensureStoreExists(): AppStore {
  if (memoryStore) return memoryStore;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const seed = getSeedData();
      fs.writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2), "utf-8");
      memoryStore = seed;
      return seed;
    }
    const raw = fs.readFileSync(STORE_PATH, "utf-8");
    memoryStore = JSON.parse(raw) as AppStore;
    return memoryStore;
  } catch {
    const seed = getSeedData();
    memoryStore = seed;
    return seed;
  }
}

export function readStore(): AppStore {
  if (!IS_VERCEL) {
    try {
      if (fs.existsSync(STORE_PATH)) {
        const raw = fs.readFileSync(STORE_PATH, "utf-8");
        memoryStore = JSON.parse(raw) as AppStore;
        return memoryStore;
      }
    } catch {
      // fall through
    }
  }
  return ensureStoreExists();
}

export function writeStore(store: AppStore): void {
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

export function resetStore(): AppStore {
  const seed = getSeedData();
  writeStore(seed);
  return seed;
}

export function formatTRY(amount: number): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(amount);
}

