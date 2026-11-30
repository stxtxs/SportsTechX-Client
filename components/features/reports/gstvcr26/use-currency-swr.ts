"use client";
/**
 * SWR for report endpoints that return amounts in the selected currency.
 * Keeps the previous data while filters change, but drops it when the currency
 * changes, so amounts in one currency are never shown with the other's symbol.
 */
import { useState } from "react";
import useSWR, { type Key } from "swr";
import type { ReportCurrency } from "./format";

export function useCurrencySWR<T>(key: Key, currency: ReportCurrency) {
  // The currency of the data last loaded; previous data is kept only while it matches.
  const [loadedIn, setLoadedIn] = useState(currency);
  const res = useSWR<T>(key, { keepPreviousData: loadedIn === currency });
  if (loadedIn !== currency && res.data !== undefined && !res.isLoading) setLoadedIn(currency);
  // While previous data is kept on screen, report "loading" only when there is
  // nothing to show, so filter changes never swap charts for placeholders.
  return { ...res, isLoading: res.isLoading && res.data === undefined };
}
