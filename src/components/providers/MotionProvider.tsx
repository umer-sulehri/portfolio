"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";

interface MotionContextValue {
  motionEnabled: boolean;
  toggleMotion: () => void;
  animationSpeed: "none" | "subtle" | "fluid";
}

const MotionContext = createContext<MotionContextValue>({
  motionEnabled: true,
  toggleMotion: () => {},
  animationSpeed: "subtle",
});

export function usePortfolioMotion() {
  return useContext(MotionContext);
}

export function MotionProvider({
  children,
  defaultEnabled = true,
  animationSpeed = "subtle",
}: {
  children: React.ReactNode;
  defaultEnabled?: boolean;
  animationSpeed?: "none" | "subtle" | "fluid";
}) {
  const [motionEnabled, setMotionEnabled] = useState<boolean>(
    animationSpeed === "none" ? false : defaultEnabled
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem("umer-motion-pref");
      if (saved === "off") setMotionEnabled(false);
      if (saved === "on" && animationSpeed !== "none") setMotionEnabled(true);
    } catch {
      // ignore storage errors
    }
  }, [animationSpeed]);

  const toggleMotion = () => {
    setMotionEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("umer-motion-pref", next ? "on" : "off");
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <MotionContext.Provider value={{ motionEnabled, toggleMotion, animationSpeed }}>
      <MotionConfig reducedMotion={motionEnabled ? "user" : "always"}>
        {children}
      </MotionConfig>
    </MotionContext.Provider>
  );
}
