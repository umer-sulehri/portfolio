"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Check, ExternalLink, Plus, Save, Trash2, Upload } from "lucide-react";
import { imageSize, uploadMedia } from "@/lib/admin/upload";
import { contrast, type Heading, type HomeKey, type HomeSection, type Look, type PageKey, type SiteContent, type SitePhoto } from "@/lib/site/site-content";
import { LinesTextarea } from "./LinesTextarea";

const TABS = [
  { id: "home", label: "Homepage sections" },
  { id: "highlights", label: "Hero, highlights & facts" },
  { id: "gallery", label: "Photo gallery" },
  { id: "pages", label: "Other page headings" },
  { id: "look", label: "Colours" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const HOME_INFO: Record<HomeKey, { name: string; from: string; href?: string }> = {
  threads: { name: "Engineering and delivery", from: "Hero & Profile", href: "/admin/profile" },
  flagship: { name: "Main project", from: "Projects", href: "/admin/projects" },
  work: { name: "Selected projects", from: "Projects marked Featured", href: "/admin/projects" },
  experience: { name: "Experience", from: "Experience", href: "/admin/experiences" },
  venture: { name: "My company", from: "Projects", href: "/admin/projects" },
  skills: { name: "Skills", from: "Skills", href: "/admin/skills" },
  community: { name: "Community and photos", from: "Events & Workshops", href: "/admin/events" },
  testimonials: { name: "Testimonials (shown once one is published)", from: "Testimonials", href: "/admin/testimonials" },
  education: { name: "Education and training", from: "Education", href: "/admin/education" },
  contact: { name: "Contact", from: "Hero & Profile", href: "/admin/profile" },
};

const PAGE_INFO: Record<PageKey, string> = {
  work: "Projects page",
  events: "Events page",
  gallery: "Events page: photos not used by an event",
  speaking: "Events page: talks (shown once one is published)",
  about: "About page",
  who: "About page: who you are (Google reads this)",
  story: "About page: your story",
  principles: "About page: how you work",
  history: "About page: experience",
  outside: "About page: community photo",
  education: "About page: education",
  contact: "Contact page",
  timeline: "Timeline page (/timeline)",
  achievements: "Timeline page: highlights",
  media: "Media page (/content)",
  blog: "Blog page (/blog)",
};

const COLOURS: { key: Exclude<keyof Look, "defaultMode">; label: string; preset: string; on?: string; onName?: string }[] = [
  { key: "accentLight", label: "Main accent, light mode", preset: "#1f449c", on: "#f4f5f0", onName: "light" },
  { key: "accentDark", label: "Main accent, dark mode", preset: "#e7b13f", on: "#0b1122", onName: "dark" },
  { key: "lapis", label: "Tile blue", preset: "#1b3f94" },
  { key: "teal", label: "Tile teal", preset: "#11666d" },
  { key: "mustard", label: "Tile mustard", preset: "#e2a730" },
  { key: "brick", label: "Tile brick", preset: "#a63a20" },
];

const input = "w-full bg-[#171717] border border-[#262626] px-3 py-2 text-sm text-[#F5F5F0]";
const small = "inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 border border-[#262626] bg-[#171717] px-3 py-2 text-xs text-[#F5F5F0] hover:border-[#315EAA] disabled:opacity-40";

function move<T>(items: T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length) return items;
  const next = [...items];
  next.splice(to, 0, next.splice(from, 1)[0]);
  return next;
}
const patchAt = <T,>(items: T[], i: number, patch: Partial<T>): T[] => items.map((x, n) => (n === i ? { ...x, ...patch } : x));

export function SiteContentEditor({ initialTab }: { initialTab?: string }) {
  const [tab, setTab] = useState<Tab>(TABS.find((t) => t.id === initialTab)?.id ?? "home");
  const [content, setContent] = useState<SiteContent | null>(null);
  const [saved, setSaved] = useState("");
  const [projects, setProjects] = useState<{ slug: string; title: string; published: boolean }[]>([]);
  const [organizations, setOrganizations] = useState<string[]>([]);
  const [busy, setBusy] = useState<"" | "save" | "upload">("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const res = await fetch("/api/admin/site-content");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setContent(data.content);
      setSaved(JSON.stringify(data.content));
      setProjects(data.projects);
      setOrganizations(data.organizations);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Could not load the site content.");
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const dirty = content !== null && JSON.stringify(content) !== saved;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (!content) {
    return (
      <div className="space-y-3 text-sm text-[#A3A3A3]" role="status">
        <p>{error || "Loading..."}</p>
        {error ? <button type="button" className={small} onClick={load}>Try again</button> : null}
      </div>
    );
  }

  const set = (patch: Partial<SiteContent>) => {
    setContent({ ...content, ...patch });
    setMessage("");
  };

  const save = async () => {
    setBusy("save");
    setError("");
    try {
      const res = await fetch("/api/admin/site-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not save. Please try again.");
      setContent(data.content);
      setSaved(JSON.stringify(data.content));
      setMessage("Saved. You see it on the site now, visitors within a few minutes.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save. Please try again.");
    } finally {
      setBusy("");
    }
  };

  const addPhotos = async (found: { src: string; title: string }[], problems: string[] = []) => {
    const photos: SitePhoto[] = [];
    for (const f of found) {
      try {
        photos.push({ ...f, ...(await imageSize(f.src)), detail: "", alt: "", about: "" });
      } catch (err) {
        problems.push(err instanceof Error ? err.message : "Could not open that picture.");
      }
    }
    if (photos.length) setContent((c) => (c ? { ...c, gallery: [...c.gallery, ...photos] } : c));
    setMessage(photos.length ? `${photos.length} photo(s) added. Fill in the captions, then save.` : "");
    setError(problems.join("; "));
  };

  const setAbout = (i: number, about: SitePhoto["about"]) =>
    // Each About page spot holds one photo.
    set({ gallery: content.gallery.map((p, n) => (n === i ? { ...p, about } : about && p.about === about ? { ...p, about: "" } : p)) });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#262626] pb-6">
        <div>
          <h1 className="font-display text-4xl text-[#F5F5F0]">Homepage & Site</h1>
          <p className="mt-1 text-sm text-[#A3A3A3]">Section text and order, highlights, photos and colours of your public site.</p>
        </div>
        <div className="flex items-center gap-2">
          <a href="/" target="_blank" rel="noreferrer" className={small}>
            View site <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
          <button type="button" onClick={save} disabled={!dirty || busy !== ""} className="inline-flex items-center gap-2 bg-[#315EAA] px-5 py-2 text-xs text-white disabled:opacity-40">
            <Save className="w-4 h-4" aria-hidden="true" />
            {busy === "save" ? "Saving..." : dirty ? "Save changes" : "Saved"}
          </button>
        </div>
      </div>

      <div aria-live="polite">
        {message ? (
          <p className="flex items-center gap-2 border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
            <Check className="w-4 h-4" aria-hidden="true" /> {message}
          </p>
        ) : null}
        {error ? <p className="border border-red-500/50 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">{error}</p> : null}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Parts of the site">
        {TABS.map((t) => (
          <button key={t.id} type="button" aria-pressed={tab === t.id} onClick={() => setTab(t.id)} className={`px-4 py-2 text-xs border ${tab === t.id ? "border-[#315EAA] bg-[#315EAA] text-white" : "border-[#262626] text-[#A3A3A3] hover:text-white"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "home" ? (
        <ol className="space-y-4">
          {content.home.map((s, i) => {
            const info = HOME_INFO[s.key];
            return (
              <li key={s.key} className={`border border-[#262626] bg-[#111111] p-5 space-y-4 ${s.visible ? "" : "opacity-60"}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-sm font-medium text-[#F5F5F0]">{i + 1}. {info.name}</h2>
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 px-2 text-xs text-[#F5F5F0]">
                      <input type="checkbox" className="accent-[#315EAA]" checked={s.visible} onChange={(e) => set({ home: patchAt(content.home, i, { visible: e.target.checked }) })} />
                      Show
                    </label>
                    <MoveButtons name={info.name} index={i} count={content.home.length} onMove={(to) => set({ home: move(content.home, i, to) })} />
                  </div>
                </div>
                <HeadingFields value={s} titleHint={s.key === "venture" ? "Uses the project name when empty" : undefined} onChange={(patch) => set({ home: patchAt<HomeSection>(content.home, i, patch) })} />
                <p className="text-xs text-[#A3A3A3]">
                  The items inside come from <a className="underline hover:text-white" href={info.href}>{info.from}</a>.
                </p>
              </li>
            );
          })}
        </ol>
      ) : null}

      {tab === "highlights" ? (
        <div className="space-y-4">
          <Panel title="Hero and footer">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name in Urdu"><input dir="rtl" lang="ur" className={input} value={content.nameUrdu} onChange={(e) => set({ nameUrdu: e.target.value })} /></Field>
              <Field label="Footer note"><input className={input} value={content.remoteNote} onChange={(e) => set({ remoteNote: e.target.value })} /></Field>
              <Field label="First button"><input className={input} value={content.workButton} onChange={(e) => set({ workButton: e.target.value })} /></Field>
              <Field label="CV button"><input className={input} value={content.cvButton} onChange={(e) => set({ cvButton: e.target.value })} /></Field>
            </div>
          </Panel>
          <Panel title="Google">
            <Field label="Name people search for"><input className={input} value={content.knownAs} onChange={(e) => set({ knownAs: e.target.value })} /></Field>
            <Field label="Google Search Console code (paste the whole HTML tag)"><input className={input} value={content.googleVerification} placeholder='<meta name="google-site-verification" content="..." />' onChange={(e) => set({ googleVerification: e.target.value })} /></Field>
          </Panel>
          <Panel title="Main project">
            <Field label="Project shown large on the homepage"><ProjectSelect projects={projects} value={content.flagshipSlug} onChange={(flagshipSlug) => set({ flagshipSlug })} /></Field>
            <Pairs legend="Parts of the system" names={["Part", "Who uses it"]} rows={content.flagshipModules.map((m) => [m.label, m.note])} onChange={(rows) => set({ flagshipModules: rows.map(([label, note]) => ({ label, note })) })} />
            <Field label="How many selected projects to show below it">
              <input type="number" min={1} max={8} className={`${input} sm:max-w-32`} value={content.workLimit} onChange={(e) => set({ workLimit: Math.min(8, Math.max(1, Number(e.target.value) || 1)) })} />
            </Field>
          </Panel>
          <Panel title="My company">
            <Field label="Project used for the blue company section"><ProjectSelect projects={projects} value={content.ventureSlug} onChange={(ventureSlug) => set({ ventureSlug })} /></Field>
            <Field label="Services, one per line"><LinesTextarea rows={6} className={input} value={content.ventureServices} onChange={(ventureServices) => set({ ventureServices })} /></Field>
          </Panel>
          <Panel title="Main employer">
            <Field label="Roles here are the main career line, the rest appear beside it">
              <select className={input} value={content.careerOrganization} onChange={(e) => set({ careerOrganization: e.target.value })}>
                {[...new Set([content.careerOrganization, ...organizations])].map((o) => <option key={o} value={o}>{o || "None"}</option>)}
              </select>
            </Field>
          </Panel>
          <Panel title="Quick facts on the About page">
            <Pairs legend="Facts" names={["Label", "Fact"]} rows={content.glance.map((g) => [g.label, g.value])} onChange={(rows) => set({ glance: rows.map(([label, value]) => ({ label, value })) })} />
          </Panel>
        </div>
      ) : null}

      {tab === "gallery" ? (
        <div className="space-y-4">
          <Panel title="Add photos">
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className={`${small} cursor-pointer justify-center focus-within:border-[#315EAA]`}>
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                {busy === "upload" ? "Uploading..." : "Upload photos"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={busy !== ""}
                  className="sr-only"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files || []);
                    e.target.value = "";
                    if (!files.length) return;
                    setBusy("upload");
                    const { items, errors } = await uploadMedia(files, { category: "Events" });
                    await addPhotos(items.map((m) => ({ src: m.public_url, title: m.title })), errors);
                    setBusy("");
                  }}
                />
              </label>
              <input aria-label="Picture address" className={input} placeholder="or paste a picture address: https://..." value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} />
              <button
                type="button"
                className={small}
                disabled={!/^(https:\/\/|\/)/.test(photoUrl.trim())}
                onClick={async () => {
                  await addPhotos([{ src: photoUrl.trim(), title: "" }]);
                  setPhotoUrl("");
                }}
              >
                Add
              </button>
            </div>
            <p className="text-xs text-[#A3A3A3]">Six or seven strong photos work best. The first one is shown largest.</p>
          </Panel>
          <ul className="space-y-4">
            {content.gallery.map((p, i) => (
              <li key={p.src} className="grid gap-4 border border-[#262626] bg-[#111111] p-4 sm:grid-cols-[180px_1fr]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt="" className="h-36 w-full object-cover" />
                <div className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Title"><input className={input} value={p.title} onChange={(e) => set({ gallery: patchAt(content.gallery, i, { title: e.target.value }) })} /></Field>
                    <Field label="Place and date"><input className={input} value={p.detail} onChange={(e) => set({ gallery: patchAt(content.gallery, i, { detail: e.target.value }) })} /></Field>
                    <Field label="Description for screen readers"><input className={input} value={p.alt} onChange={(e) => set({ gallery: patchAt(content.gallery, i, { alt: e.target.value }) })} /></Field>
                    <Field label="Also on the About page">
                      <select className={input} value={p.about} onChange={(e) => setAbout(i, e.target.value as SitePhoto["about"])}>
                        <option value="">No</option>
                        <option value="story">Beside your story</option>
                        <option value="outside">Large community photo</option>
                      </select>
                    </Field>
                  </div>
                  <div className="flex gap-2">
                    <MoveButtons name={p.title || `photo ${i + 1}`} index={i} count={content.gallery.length} onMove={(to) => set({ gallery: move(content.gallery, i, to) })} />
                    <button type="button" className={small} onClick={() => set({ gallery: content.gallery.filter((_, n) => n !== i) })}>
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Remove from site
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {tab === "pages" ? (
        <div className="space-y-4">
          {(Object.keys(PAGE_INFO) as PageKey[]).map((k) => (
            <Panel key={k} title={PAGE_INFO[k]}>
              <HeadingFields
                value={content.pages[k]}
                noteHint={k === "about" ? "Edit the intro in Hero & Profile" : k === "principles" ? "Uses your philosophy from Hero & Profile when empty" : undefined}
                noteDisabled={k === "about"}
                noUrdu={["who", "timeline", "achievements", "media", "blog"].includes(k)}
                onChange={(patch) => set({ pages: { ...content.pages, [k]: { ...content.pages[k], ...patch } } })}
              />
            </Panel>
          ))}
        </div>
      ) : null}

      {tab === "look" ? (
        <div className="space-y-4">
          <Panel title="Light or dark">
            <Field label="What a first-time visitor sees">
              <select className={`${input} sm:max-w-sm`} value={content.look.defaultMode} onChange={(e) => set({ look: { ...content.look, defaultMode: e.target.value as Look["defaultMode"] } })}>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="system">Same as their device</option>
              </select>
            </Field>
          </Panel>
          <Panel title="Colours">
            <div className="grid gap-5 sm:grid-cols-2">
              {COLOURS.map((c) => {
                const value = content.look[c.key] || c.preset;
                const weak = c.on ? contrast(value, c.on) < 4.5 : false;
                return (
                  <div key={c.key} className="space-y-2">
                    <Field label={c.label}>
                      <input type="color" className="h-10 w-20 border border-[#262626] bg-[#171717] p-1" value={value} onChange={(e) => set({ look: { ...content.look, [c.key]: e.target.value } })} />
                    </Field>
                    <p className="flex items-center gap-3 text-xs text-[#A3A3A3]">
                      {value}
                      {content.look[c.key] ? (
                        <button type="button" className="underline hover:text-white" onClick={() => set({ look: { ...content.look, [c.key]: "" } })}>Use original</button>
                      ) : null}
                    </p>
                    {weak ? <p className="text-xs text-amber-300">Hard to read on the {c.onName} background. Pick a {c.onName === "light" ? "darker" : "lighter"} shade.</p> : null}
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>
      ) : null}
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border border-[#262626] bg-[#111111] p-5 space-y-4">
      <h2 className="text-sm font-medium text-[#F5F5F0]">{title}</h2>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs text-[#A3A3A3]">{label}</span>
      {children}
    </label>
  );
}

function HeadingFields({ value, onChange, titleHint, noteHint, noteDisabled, noUrdu }: { value: Heading; onChange: (patch: Partial<Heading>) => void; titleHint?: string; noteHint?: string; noteDisabled?: boolean; noUrdu?: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
      <Field label="Heading"><input className={input} value={value.title} placeholder={titleHint} onChange={(e) => onChange({ title: e.target.value })} /></Field>
      {noUrdu ? null : <Field label="Urdu word"><input dir="rtl" lang="ur" className={input} value={value.urdu} onChange={(e) => onChange({ urdu: e.target.value })} /></Field>}
      <div className="sm:col-span-2">
        <Field label="Text under the heading"><textarea rows={2} disabled={noteDisabled} className={`${input} disabled:opacity-50`} value={value.note} placeholder={noteHint ?? "Optional"} onChange={(e) => onChange({ note: e.target.value })} /></Field>
      </div>
    </div>
  );
}

function MoveButtons({ name, index, count, onMove }: { name: string; index: number; count: number; onMove: (to: number) => void }) {
  return (
    <>
      <button type="button" className={small} disabled={index === 0} aria-label={`Move ${name} up`} onClick={() => onMove(index - 1)}><ArrowUp className="w-3.5 h-3.5" aria-hidden="true" /></button>
      <button type="button" className={small} disabled={index === count - 1} aria-label={`Move ${name} down`} onClick={() => onMove(index + 1)}><ArrowDown className="w-3.5 h-3.5" aria-hidden="true" /></button>
    </>
  );
}

function ProjectSelect({ projects, value, onChange }: { projects: { slug: string; title: string; published: boolean }[]; value: string; onChange: (slug: string) => void }) {
  const missing = value !== "" && !projects.some((p) => p.slug === value);
  return (
    <select className={input} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">None (hide this section)</option>
      {missing ? <option value={value}>{value} (not found)</option> : null}
      {projects.map((p) => <option key={p.slug} value={p.slug}>{p.title}{p.published ? "" : " (not published, stays hidden)"}</option>)}
    </select>
  );
}

function Pairs({ legend, names, rows, onChange }: { legend: string; names: [string, string]; rows: string[][]; onChange: (rows: string[][]) => void }) {
  const edit = (i: number, col: number, v: string) => onChange(rows.map((r, n) => (n === i ? r.map((x, c) => (c === col ? v : x)) : r)));
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-xs text-[#A3A3A3]">{legend}</legend>
      {rows.map((r, i) => (
        <div key={i} className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[1fr_2fr_auto]">
          <input aria-label={`${names[0]} ${i + 1}`} placeholder={names[0]} className={input} value={r[0]} onChange={(e) => edit(i, 0, e.target.value)} />
          <input aria-label={`${names[1]} ${i + 1}`} placeholder={names[1]} className={`${input} col-start-1 sm:col-start-2`} value={r[1]} onChange={(e) => edit(i, 1, e.target.value)} />
          <div className="col-start-2 row-start-1 flex gap-1 sm:col-start-3">
            <MoveButtons name={r[0] || `row ${i + 1}`} index={i} count={rows.length} onMove={(to) => onChange(move(rows, i, to))} />
            <button type="button" className={small} aria-label={`Remove ${r[0] || `row ${i + 1}`}`} onClick={() => onChange(rows.filter((_, n) => n !== i))}><Trash2 className="w-3.5 h-3.5" aria-hidden="true" /></button>
          </div>
        </div>
      ))}
      <button type="button" className={small} onClick={() => onChange([...rows, ["", ""]])}><Plus className="w-3.5 h-3.5" aria-hidden="true" /> Add row</button>
    </fieldset>
  );
}
