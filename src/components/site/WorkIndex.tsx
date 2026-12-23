"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/types/cms";
import { WorkRow } from "./WorkRow";

export function WorkIndex({ projects }: { projects: Project[] }) {
  const [category, setCategory] = useState("All");
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(projects.map((p) => p.category).filter(Boolean)))],
    [projects]
  );
  const shown = category === "All" ? projects : projects.filter((p) => p.category === category);

  return (
    <>
      <div className="ss-filters" role="group" aria-label="Filter projects by type">
        {categories.map((c) => (
          <button key={c} type="button" className="ss-filter" aria-pressed={category === c} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>
      <p className="ss-sr" aria-live="polite">
        Showing {shown.length} projects
      </p>
      <div className="ss-rows">
        {shown.map((p) => (
          <WorkRow key={p.id} project={p} seed={projects.indexOf(p)} />
        ))}
      </div>
    </>
  );
}
