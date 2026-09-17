// © 2025 Jeff. All rights reserved.
// Tiny shared store for the Marketplace search query and category.
// Keeps the sidebar panel and the Marketplace page in sync without prop drilling.

import { useSyncExternalStore } from "react";

let query = "";
const queryListeners = new Set<() => void>();

export function setMarketplaceQuery(q: string) {
  if (q === query) return;
  query = q;
  queryListeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  queryListeners.add(cb);
  return () => {
    queryListeners.delete(cb);
  };
}

function getSnapshot() {
  return query;
}

export function useMarketplaceQuery() {
  return useSyncExternalStore(subscribe, getSnapshot);
}

// ---- Category filter (shared by the sidebar dialog + results grid) ----
let category = "All";
const categoryListeners = new Set<() => void>();

export function setMarketplaceCategory(c: string) {
  if (c === category) return;
  category = c;
  categoryListeners.forEach((l) => l());
}

function subscribeCategory(cb: () => void) {
  categoryListeners.add(cb);
  return () => {
    categoryListeners.delete(cb);
  };
}

function getCategorySnapshot() {
  return category;
}

export function useMarketplaceCategory() {
  return useSyncExternalStore(subscribeCategory, getCategorySnapshot);
}