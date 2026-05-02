import { sha256 } from "./crypto";
import type { ChainEvent, EventType, ProductMeta } from "./types";

const STORAGE_KEY = "arogya_chain_v1";
const META_KEY = "arogya_products_v1";
const GENESIS_HASH = "0".repeat(64);

const SAFE_PESTICIDE = 0.01; // mg/kg — illustrative

export interface ChainState {
  events: ChainEvent[];
  products: Record<string, ProductMeta>;
}

function load(): ChainState {
  try {
    const events = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as ChainEvent[];
    const products = JSON.parse(localStorage.getItem(META_KEY) || "{}") as Record<string, ProductMeta>;
    return { events, products };
  } catch {
    return { events: [], products: {} };
  }
}

function save(state: ChainState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.events));
  localStorage.setItem(META_KEY, JSON.stringify(state.products));
}

export function getState(): ChainState {
  return load();
}

export function getEventsForProduct(productId: string): ChainEvent[] {
  return load().events.filter((e) => e.productId === productId);
}

export function getAllProductIds(): string[] {
  const { events, products } = load();
  const set = new Set<string>(Object.keys(products));
  events.forEach((e) => set.add(e.productId));
  return Array.from(set);
}

export interface NewEventInput {
  productId: string;
  productName?: string;
  actor: string;
  latitude: number;
  longitude: number;
  type: EventType;
  data: Record<string, string | number | boolean>;
}

export interface ValidationResult {
  ok: boolean;
  error?: string;
}

export function validateEvent(input: NewEventInput, existingForProduct: ChainEvent[]): ValidationResult {
  if (!input.productId.trim()) return { ok: false, error: "Product ID is required" };
  if (!input.actor.trim()) return { ok: false, error: "Actor / wallet is required" };

  const { latitude: lat, longitude: lng } = input;
  if (Number.isNaN(lat) || Number.isNaN(lng)) return { ok: false, error: "Latitude / longitude required" };
  if (lat < 8 || lat > 35) return { ok: false, error: "Latitude must be within India (8–35)" };
  if (lng < 68 || lng > 97) return { ok: false, error: "Longitude must be within India (68–97)" };

  // Flow rules
  const types = existingForProduct.map((e) => e.type);
  if (input.type === "CollectionEvent" && types.includes("CollectionEvent")) {
    return { ok: false, error: "A CollectionEvent already exists for this product" };
  }
  if (input.type === "ProcessingStep" && !types.includes("CollectionEvent")) {
    return { ok: false, error: "ProcessingStep requires a prior CollectionEvent" };
  }
  if (input.type === "QualityTest" && !types.includes("ProcessingStep")) {
    return { ok: false, error: "QualityTest requires a prior ProcessingStep" };
  }

  // Quality rules
  if (input.type === "QualityTest") {
    const moisture = Number(input.data.moisture);
    const pesticide = Number(input.data.pesticideLevel);
    if (!Number.isFinite(moisture)) return { ok: false, error: "moisture (number) is required for QualityTest" };
    if (moisture > 12) return { ok: false, error: `moisture must be ≤ 12 (got ${moisture})` };
    if (!Number.isFinite(pesticide)) return { ok: false, error: "pesticideLevel (number) is required" };
    if (pesticide > SAFE_PESTICIDE) return { ok: false, error: `pesticideLevel must be ≤ ${SAFE_PESTICIDE} (got ${pesticide})` };
  }

  return { ok: true };
}

async function computeHash(e: Omit<ChainEvent, "hash">): Promise<string> {
  const payload = JSON.stringify({
    id: e.id,
    productId: e.productId,
    timestamp: e.timestamp,
    actor: e.actor,
    latitude: e.latitude,
    longitude: e.longitude,
    type: e.type,
    data: e.data,
    previousHash: e.previousHash,
  });
  return sha256(payload);
}

export async function appendEvent(input: NewEventInput): Promise<ChainEvent> {
  const state = load();
  const productEvents = state.events.filter((e) => e.productId === input.productId);

  if (state.products[input.productId]?.recalled) {
    throw new Error("Product is recalled — no new events allowed");
  }

  const v = validateEvent(input, productEvents);
  if (!v.ok) throw new Error(v.error);

  const lastGlobal = state.events[state.events.length - 1];
  const previousHash = lastGlobal ? lastGlobal.hash : GENESIS_HASH;

  const base: Omit<ChainEvent, "hash"> = {
    id: crypto.randomUUID(),
    productId: input.productId,
    productName: input.productName,
    timestamp: Date.now(),
    actor: input.actor,
    latitude: input.latitude,
    longitude: input.longitude,
    type: input.type,
    data: input.data,
    previousHash,
  };
  const hash = await computeHash(base);
  const event: ChainEvent = { ...base, hash };

  state.events.push(event);
  if (!state.products[input.productId]) {
    state.products[input.productId] = {
      productId: input.productId,
      productName: input.productName || input.productId,
      recalled: false,
    };
  } else if (input.productName) {
    state.products[input.productId].productName = input.productName;
  }
  save(state);
  return event;
}

export function recallProduct(productId: string, reason: string) {
  const state = load();
  if (!state.products[productId]) {
    state.products[productId] = { productId, productName: productId, recalled: true, recallReason: reason };
  } else {
    state.products[productId].recalled = true;
    state.products[productId].recallReason = reason;
  }
  save(state);
}

export function unrecallProduct(productId: string) {
  const state = load();
  if (state.products[productId]) {
    state.products[productId].recalled = false;
    state.products[productId].recallReason = undefined;
    save(state);
  }
}

export async function verifyChain(): Promise<{ valid: boolean; brokenAt?: string }> {
  const { events } = load();
  let prev = GENESIS_HASH;
  for (const e of events) {
    if (e.previousHash !== prev) return { valid: false, brokenAt: e.id };
    const { hash: _h, ...base } = e;
    void _h;
    const expected = await computeHash(base);
    if (expected !== e.hash) return { valid: false, brokenAt: e.id };
    prev = e.hash;
  }
  return { valid: true };
}

export function clearAll() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(META_KEY);
}

/** Seed a sample Ashwagandha product chain if storage is empty. */
export async function seedDemoIfEmpty() {
  const { events } = load();
  if (events.length > 0) return;

  const productId = "ASH-2025-001";
  const productName = "Ashwagandha (Withania somnifera)";

  await appendEvent({
    productId,
    productName,
    actor: "farmer:rajesh.kumar@neemuch",
    latitude: 24.4716,
    longitude: 74.8707,
    type: "CollectionEvent",
    data: { region: "Neemuch, MP", weight_kg: 22, harvestMethod: "hand-picked" },
  });
  await appendEvent({
    productId,
    productName,
    actor: "processor:sunrise-agro",
    latitude: 23.0225,
    longitude: 72.5714,
    type: "ProcessingStep",
    data: { method: "shade-dried", duration_days: 7, facility: "Sunrise Agro, Ahmedabad" },
  });
  await appendEvent({
    productId,
    productName,
    actor: "lab:certilab-delhi",
    latitude: 28.6139,
    longitude: 77.209,
    type: "QualityTest",
    data: { moisture: 9.2, pesticideLevel: 0.004, withanolides_pct: 2.8, passed: true },
  });
}
