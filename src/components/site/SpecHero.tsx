"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { JaliField } from "./JaliField";
import { Mihrab } from "./Mihrab";
import { Star } from "./Star";
import { Urdu } from "./Urdu";

type Props = {
  name: string;
  nameUrdu: string;
  headline: string;
  bio: string;
  location: string;
  timezone: string;
  timezoneLabel: string;
  remoteNote: string;
  portrait: string;
  cvUrl: string | null;
  workButton: string;
  cvButton: string;
  now: { position: string; organization: string } | null;
  stack: string[];
};

/** Local time in the owner's timezone; empty on the server to avoid a hydration mismatch. */
function useLocalTime(timeZone: string) {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 20_000);
    return () => window.clearInterval(id);
  }, [timeZone]);
  return time;
}

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

export function SpecHero(props: Props) {
  const { name, nameUrdu, headline, bio, location, timezone, timezoneLabel, remoteNote, portrait, cvUrl, workButton, cvButton, now, stack } = props;
  const sectionRef = useRef<HTMLElement>(null);
  const time = useLocalTime(timezone);

  // The portrait drifts a few pixels behind the arch, so the opening reads as depth.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      el.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    };
    el.addEventListener("pointermove", onMove);
    return () => el.removeEventListener("pointermove", onMove);
  }, []);

  const words = headline.split(" ");

  return (
    <section ref={sectionRef} className="ss-hero" aria-labelledby="hero-title">
      <div className="ss-hero-stage">
        <JaliField className="ss-hero-jali" />
        <div className="ss-wrap ss-hero-grid">
          <div className="ss-hero-copy">
            <Urdu className="ss-hero-urdu">{nameUrdu}</Urdu>
            <h1 id="hero-title">
              <span className="ss-hero-name ss-in" style={delay(500)}>
                {name}
              </span>
              <span className="ss-sr">, </span>
              <span className="ss-display ss-hero-title">
                {words.map((w, i) => (
                  <Fragment key={`${w}-${i}`}>
                    <span className="ss-cut">
                      <span style={delay(600 + i * 80)}>{w}</span>
                    </span>
                    {i < words.length - 1 ? " " : null}
                  </Fragment>
                ))}
              </span>
            </h1>
            <p className="ss-lead ss-in" style={delay(950)}>
              {bio}
            </p>
            <div className="ss-ctas ss-in" style={delay(1050)}>
              <Link className="ss-btn ss-btn-primary" href="/work">
                {workButton} <ArrowRight size={16} aria-hidden="true" />
              </Link>
              {cvUrl ? (
                <a className="ss-btn ss-btn-ghost" href={cvUrl} download>
                  {cvButton} <ArrowDown size={16} aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </div>

          <div className="ss-hero-visual">
            <Mihrab src={portrait} alt={`Portrait of ${name}`} id="hero-arch" priority sizes="(max-width: 899px) 90vw, 480px" />
            <p className="ss-hero-caption ss-in" style={delay(1200)}>
              {now ? (
                <span>
                  {now.position} at {now.organization}
                </span>
              ) : null}
              <span>
                {location}, <span className="ss-clock">{time ?? "--:--"}</span> {timezoneLabel}
              </span>
            </p>
          </div>
        </div>
      </div>

      {stack.length ? (
        <div className="ss-marquee" aria-label="Tools I work with">
          {[false, true].map((dup) => (
            <ul className="ss-marquee-track" key={String(dup)} aria-hidden={dup || undefined}>
              {stack.map((s) => (
                <li key={s}>
                  <Star size={16} />
                  {s}
                </li>
              ))}
            </ul>
          ))}
        </div>
      ) : null}
      <p className="ss-sr">{remoteNote}</p>
    </section>
  );
}
