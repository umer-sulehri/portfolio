"use client";

import { useState } from "react";

const clean = (text: string) => text.split("\n").map((x) => x.trim()).filter(Boolean);

/** One item per line. Keeps the raw text while typing, so spaces and new lines are not swallowed. */
export function LinesTextarea({ value, onChange, rows = 4, className, placeholder = "One item per line", id }: {
  value: string[];
  onChange: (lines: string[]) => void;
  rows?: number;
  className?: string;
  placeholder?: string;
  id?: string;
}) {
  const [raw, setRaw] = useState(value.join("\n"));
  const [seen, setSeen] = useState(value);
  // Changed from outside (another record opened, a file attached): show the new value.
  if (value !== seen) {
    setSeen(value);
    if (clean(raw).join("\n") !== value.join("\n")) setRaw(value.join("\n"));
  }
  return (
    <textarea
      id={id}
      rows={rows}
      value={raw}
      placeholder={placeholder}
      className={className}
      onChange={(e) => {
        setRaw(e.target.value);
        onChange(clean(e.target.value));
      }}
    />
  );
}
