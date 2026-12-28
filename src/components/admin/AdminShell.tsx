"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  Clock,
  Code2,
  Database,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  Globe,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Link2,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Mic,
  Navigation,
  Palette,
  Settings,
  Shield,
  Sparkles,
  User,
  UserCheck,
  X,
} from "lucide-react";
import type { AdminRole, AdminUser, Permission } from "@/types/cms";

interface NavGroup {
  label: string;
  items: Array<{
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    permission?: Permission;
  }>;
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    label: "Control Center",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard, permission: "dashboard:view" },
      { href: "/admin/site", label: "Homepage & Site", icon: Layers, permission: "sections:manage" },
      { href: "/admin/profile", label: "Hero & Profile", icon: User, permission: "profile:manage" },
      { href: "/admin/navigation", label: "Navigation", icon: Navigation, permission: "navigation:manage" },
      { href: "/admin/socials", label: "Social Links", icon: Link2, permission: "profile:manage" },
    ],
  },
  {
    label: "Portfolio & Brand",
    items: [
      { href: "/admin/projects", label: "Projects", icon: FolderOpen, permission: "projects:manage" },
      { href: "/admin/experiences", label: "Experience", icon: Briefcase, permission: "experiences:manage" },
      { href: "/admin/timeline", label: "Career Timeline", icon: Clock, permission: "timeline:manage" },
      { href: "/admin/achievements", label: "Achievements", icon: Sparkles, permission: "achievements:manage" },
      { href: "/admin/skills", label: "Skills", icon: Code2, permission: "skills:manage" },
      { href: "/admin/education", label: "Education", icon: GraduationCap, permission: "education:manage" },
      { href: "/admin/certifications", label: "Certifications", icon: Award, permission: "certifications:manage" },
    ],
  },
  {
    label: "Community & Media",
    items: [
      { href: "/admin/events", label: "Events & Workshops", icon: Calendar, permission: "events:manage" },
      { href: "/admin/registrations", label: "Registrations", icon: UserCheck, permission: "inquiries:manage" },
      { href: "/admin/speaking", label: "Speaking", icon: Mic, permission: "speaking:manage" },
      { href: "/admin/media", label: "Media Library", icon: ImageIcon, permission: "media:manage" },
      { href: "/admin/albums", label: "Albums", icon: FolderOpen, permission: "albums:manage" },
      { href: "/admin/blog", label: "Blog & Articles", icon: BookOpen, permission: "blog:manage" },
      { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote, permission: "testimonials:manage" },
      { href: "/admin/resumes", label: "Resumes / CV", icon: FileText, permission: "resumes:manage" },
    ],
  },
  {
    label: "System & Appearance",
    items: [
      { href: "/admin/inquiries", label: "Contact Inquiries", icon: Mail, permission: "inquiries:manage" },
      { href: "/admin/site?tab=look", label: "Colours", icon: Palette, permission: "sections:manage" },
      { href: "/admin/seo", label: "SEO Manager", icon: Globe, permission: "seo:manage" },
      { href: "/admin/settings", label: "Site Settings", icon: Settings, permission: "settings:manage" },
      { href: "/admin/users", label: "Users & Roles", icon: Shield, permission: "users:manage" },
      { href: "/admin/logs", label: "Activity Logs", icon: Activity, permission: "logs:view" },
      { href: "/admin/backup", label: "Backup & Restore", icon: Database, permission: "backup:manage" },
    ],
  },
];

export function AdminShell({
  user,
  role,
  permissions,
  initialPreviewMode,
  children,
}: {
  user: AdminUser;
  role: AdminRole;
  permissions: Permission[];
  initialPreviewMode: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState(initialPreviewMode);

  const can = (perm?: Permission) => {
    if (!perm || role.slug === "super_admin") return true;
    return permissions.includes(perm);
  };

  const togglePreview = async () => {
    const next = !previewMode;
    const res = await fetch("/api/admin/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: next }),
    });
    if (res.ok) {
      setPreviewMode(next);
      if (next) {
        window.open("/", "_blank", "noopener,noreferrer");
      }
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0c0c0c] border-r border-[#262626] text-[#F5F5F0]">
      <div className="p-5 border-b border-[#262626] flex items-center justify-between">
        <div>
          <Link href="/admin" className="font-display text-2xl tracking-tight">
            Umer CMS
          </Link>
          <p className="font-mono-label text-[10px] text-[#315EAA] mt-0.5">
            {role.name}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 text-[#A3A3A3]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-6">
        {ADMIN_NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter((item) => can(item.permission));
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.label} className="space-y-1">
              <p className="px-3 text-[10px] font-mono-label text-[#A3A3A3]/70 mb-1.5">
                {group.label}
              </p>
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-2.5 px-3 py-2 text-xs transition-colors ${
                      active
                        ? "bg-[#315EAA] text-white font-medium"
                        : "text-[#A3A3A3] hover:text-[#F5F5F0] hover:bg-[#171717]"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#262626] space-y-3">
        <div className="text-xs">
          <p className="font-medium truncate">{user.full_name}</p>
          <p className="text-[#A3A3A3] text-[11px] truncate">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 border border-[#262626] py-2 text-xs font-mono-label text-[#A3A3A3] hover:text-white hover:border-red-500/60 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#080808] text-[#F5F5F0] flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar drawer */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 h-full">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/70"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      ) : null}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 border-b border-[#262626] bg-[#080808]/95 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 border border-[#262626] text-[#F5F5F0]"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="font-mono-label text-[11px] text-[#A3A3A3]">
              Portfolio Control Center
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={togglePreview}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono-label border transition-colors ${
                previewMode
                  ? "border-[#315EAA] bg-[#315EAA] text-white"
                  : "border-[#262626] text-[#F5F5F0] hover:border-[#315EAA]"
              }`}
            >
              {previewMode ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" />
              )}
              <span>{previewMode ? "Preview On" : "Preview Drafts"}</span>
            </button>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono-label border border-[#262626] text-[#A3A3A3] hover:text-white transition-colors"
            >
              <span>Live Site</span>
              <span>↗</span>
            </a>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
