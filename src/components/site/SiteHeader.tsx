"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Menu, Moon, Search, Sun, X } from "lucide-react";
import type { NavigationItem } from "@/types/cms";
import { siteLinks } from "@/lib/site/helpers";
import { Star } from "./Star";
import { SearchModal } from "@/components/public/SearchModal";

type Mode = "light" | "dark";

function isActive(pathname: string, href: string): boolean {
  if (href.startsWith("/#")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader({
  name,
  role,
  navigation,
  cvUrl,
  email,
  previewMode,
  venture,
}: {
  name: string;
  role: string;
  navigation: NavigationItem[];
  cvUrl: string | null;
  email: string;
  previewMode: boolean;
  venture: { title: string; url: string } | null;
}) {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mode, setMode] = useState<Mode>("light");
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const links = siteLinks(navigation.filter((item) => item.location !== "footer"));

  useEffect(() => {
    setMode(document.documentElement.getAttribute("data-ss-theme") === "dark" ? "dark" : "light");
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on navigation.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const closeMenu = useCallback(() => {
    setOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, closeMenu]);

  const toggleMode = () => {
    const next: Mode = mode === "dark" ? "light" : "dark";
    setMode(next);
    document.documentElement.setAttribute("data-ss-theme", next);
    try {
      localStorage.setItem("ss-theme", next);
    } catch {
      /* storage unavailable */
    }
  };

  return (
    <>
      {previewMode ? (
        <div className="ss-mono" style={{ background: "var(--ss-accent)", color: "#fff", textAlign: "center", padding: "0.35rem" }}>
          Draft preview: unpublished content is visible
        </div>
      ) : null}
      <header className="ss-header" data-scrolled={scrolled || open ? "true" : "false"}>
        <div className="ss-wrap ss-header-inner">
          <Link href="/" className="ss-brand" aria-label={`${name}, home`}>
            <Star className="ss-mark" />
            <span className="ss-brand-name">
              {name.split(" ").slice(-2).join(" ")}
              <span className="ss-brand-role">{role}</span>
            </span>
          </Link>

          <nav className="ss-nav" aria-label="Primary">
            {links.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                {...(item.open_in_new_tab ? { target: "_blank", rel: "noreferrer" } : {})}
              >
                {item.label}
              </Link>
            ))}
            {venture ? (
              <a href={venture.url} target="_blank" rel="noopener" className="ss-nav-out">
                {venture.title} <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ) : null}
          </nav>

          <div className="ss-header-actions">
            <button type="button" className="ss-icon-btn" onClick={() => setSearchOpen(true)} aria-label="Search the site">
              <Search size={17} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="ss-icon-btn"
              onClick={toggleMode}
              aria-label={mode === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            >
              {mode === "dark" ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
            </button>
            {cvUrl ? (
              <a className="ss-btn ss-btn-ghost ss-btn-sm ss-header-cv" href={cvUrl} download>
                CV <ArrowDown size={14} aria-hidden="true" />
              </a>
            ) : null}
            <button
              ref={menuButtonRef}
              type="button"
              className="ss-icon-btn ss-menu-btn"
              aria-expanded={open}
              aria-controls="ss-mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div className="ss-mobile-menu" id="ss-mobile-menu" ref={menuRef}>
          <nav className="ss-wrap" aria-label="Mobile">
            <ol>
              <li>
                <Link href="/" onClick={() => setOpen(false)}>
                  Home
                </Link>
              </li>
              {links.map((item) => (
                <li key={item.id}>
                  <Link href={item.href} onClick={() => setOpen(false)} aria-current={isActive(pathname, item.href) ? "page" : undefined}>
                    {item.label}
                  </Link>
                </li>
              ))}
              {venture ? (
                <li>
                  <a href={venture.url} target="_blank" rel="noopener" className="ss-nav-out">
                    {venture.title} <ArrowUpRight size={20} aria-hidden="true" />
                  </a>
                </li>
              ) : null}
            </ol>
            <div className="ss-mobile-menu-foot">
              {email ? (
                <a className="ss-link" href={`mailto:${email}`}>
                  {email}
                </a>
              ) : null}
              {cvUrl ? (
                <a className="ss-btn ss-btn-primary" href={cvUrl} download style={{ justifySelf: "start" }}>
                  Download CV <ArrowDown size={15} aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </nav>
        </div>
      ) : null}

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
