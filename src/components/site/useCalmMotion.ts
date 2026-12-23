"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/** Reduced-motion preference, applied after mount so the first client render matches the server's HTML. */
export function useCalmMotion(): boolean {
  const reduce = useReducedMotion();
  const [calm, setCalm] = useState(false);
  useEffect(() => setCalm(Boolean(reduce)), [reduce]);
  return calm;
}
