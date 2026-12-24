import Image from "./SiteImage";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/types/cms";
import { projectCover, projectStatus } from "@/lib/site/helpers";
import { TileArt } from "./TileArt";

const TONES = ["lapis", "teal", "mustard", "brick"] as const;

export function WorkRow({ project, seed }: { project: Project; seed: number }) {
  const status = projectStatus(project);
  const cover = projectCover(project);
  return (
    <Link href={`/work/${project.slug}`} className="ss-row">
      <div className="ss-row-thumb" data-tone={TONES[seed % TONES.length]}>
        {cover ? <Image src={cover} alt="" fill sizes="(max-width: 899px) 90vw, 280px" /> : <TileArt seed={seed} />}
      </div>
      <div className="ss-row-main">
        <div className="ss-row-title">
          <h3 className="ss-h3">{project.title}</h3>
          {project.subtitle ? <span>{project.subtitle}</span> : null}
        </div>
        <p>{project.short_description}</p>
      </div>
      <div className="ss-row-meta">
        <span className="ss-status ss-row-status" data-tone={status.tone}>
          {status.label}
        </span>
        {project.role ? <span className="ss-row-role">{project.role}</span> : null}
        <div className="ss-tags">
          {project.technologies.slice(0, 4).map((tech) => (
            <span className="ss-tag" key={tech}>
              {tech}
            </span>
          ))}
        </div>
      </div>
      <ArrowUpRight className="ss-row-arrow" size={22} aria-hidden="true" />
    </Link>
  );
}
