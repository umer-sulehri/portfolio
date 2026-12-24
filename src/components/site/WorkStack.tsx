"use client";

import Image from "./SiteImage";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Project } from "@/types/cms";
import { hostOf, projectCover } from "@/lib/site/helpers";
import { Reveal } from "./Reveal";
import { useCalmMotion } from "./useCalmMotion";
import { TileArt } from "./TileArt";

const TONES = ["lapis", "teal", "mustard", "brick"] as const;

/** Project panels that stack like glazed tiles: each one slides over the last. */
export function WorkStack({ projects }: { projects: Project[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <ol className="ss-stack" ref={ref}>
      {projects.map((p, i) => (
        <Panel key={p.id} project={p} index={i} total={projects.length} progress={scrollYProgress} />
      ))}
    </ol>
  );
}

function Panel({ project, index, total, progress }: { project: Project; index: number; total: number; progress: MotionValue<number> }) {
  const reduce = useCalmMotion();
  const scale = useTransform(progress, [index / total, 1], [1, 1 - (total - 1 - index) * 0.03]);
  const cover = projectCover(project);

  return (
    <li className="ss-panel-slot" style={{ "--i": index } as React.CSSProperties}>
      <motion.article className="ss-panel" data-tone={TONES[index % TONES.length]} style={reduce ? undefined : { scale }}>
        <div className="ss-panel-copy">
          <h3 className="ss-display">
            <Link href={`/work/${project.slug}`}>{project.title}</Link>
          </h3>
          {project.subtitle ? <p className="ss-panel-sub">{project.subtitle}</p> : null}
          <p>{project.short_description}</p>
          <dl>
            <div>
              <dt>My part</dt>
              <dd>{project.role}</dd>
            </div>
            <div>
              <dt>Built with</dt>
              <dd>{project.technologies.slice(0, 4).join(", ")}</dd>
            </div>
          </dl>
          <div className="ss-panel-links">
            <span className="ss-panel-cta">
              Read the case study <ArrowRight size={16} aria-hidden="true" />
            </span>
            {project.live_url ? (
              <a href={project.live_url} target="_blank" rel="noreferrer">
                {hostOf(project.live_url)} <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>
        <Reveal className="ss-panel-shot">
          {cover ? (
            <Image src={cover} alt={`${project.title} website`} fill sizes="(max-width: 899px) 90vw, 720px" />
          ) : (
            <TileArt seed={index} />
          )}
        </Reveal>
      </motion.article>
    </li>
  );
}
