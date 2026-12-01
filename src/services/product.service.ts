import { apiFetch, parseResponse } from "./api";
import type { Product } from "../types";

export async function getProducts(): Promise<Product[]> {
  const response = await apiFetch("/products");
  return parseResponse<Product[]>(response);
}