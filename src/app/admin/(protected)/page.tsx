import React from "react";
import Link from "next/link";
import {
  Activity,
  Award,
  Briefcase,
  Calendar,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  Mail,
  Palette,
  Plus,
  UserCheck,
} from "lucide-react";
import { getDashboardStats } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  const cards = [
    { label: "Total Projects", value: stats.totalProjects, sub: `${stats.publishedProjects} published · ${stats.draftProjects} drafts`, href: "/admin/projects", icon: FolderOpen },
    { label: "Experiences", value: stats.totalExperiences, sub: "Career roles & ventures", href: "/admin/experiences", icon: Briefcase },
    { label: "Events & Community", value: stats.totalEvents, sub: `${stats.totalSpeaking} speaking records`, href: "/admin/events", icon: Calendar },
    { label: "Achievements", value: stats.totalAchievements, sub: `${stats.totalCertifications} certifications`, href: "/admin/achievements", icon: Award },
    { label: "Media Assets", value: stats.totalMedia, sub: `${stats.totalPhotographs} photos · ${stats.totalVideos} videos`, href: "/admin/media", icon: ImageIcon },
    { label: "Articles", value: stats.totalBlogPosts, sub: `${stats.publishedContent} total published`, href: "/admin/blog", icon: FileText },
    { label: "Event Registrations", value: stats.totalRegistrations, sub: `${stats.pendingRegistrations} waiting for your decision`, href: "/admin/registrations", icon: UserCheck },
    { label: "Contact Inquiries", value: stats.totalInquiries, sub: `${stats.unreadInquiries} unread messages`, href: "/admin/inquiries", icon: Mail },
  ];

  const quickActions = [
    { label: "Add Project", href: "/admin/projects", icon: Plus },
    { label: "New Event", href: "/admin/events", icon: Calendar },
    { label: "Edit Homepage", href: "/admin/site", icon: Layers },
    { label: "Upload Media", href: "/admin/media", icon: ImageIcon },
    { label: "Colours", href: "/admin/site?tab=look", icon: Palette },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#262626] pb-6">
        <div>
          <p className="font-mono-label text-[11px] text-[#315EAA]">
            CMS OVERVIEW
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#F5F5F0]">
            Portfolio Control Center
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {quickActions.map((qa) => {
            const Icon = qa.icon;
            return (
              <Link
                key={qa.href}
                href={qa.href}
                className="inline-flex items-center gap-2 border border-[#262626] bg-[#171717] px-3.5 py-2 text-xs font-mono-label text-[#F5F5F0] hover:border-[#315EAA] transition-colors"
              >
                <Icon className="w-3.5 h-3.5 text-[#315EAA]" />
                <span>{qa.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              href={c.href}
              className="border border-[#262626] bg-[#111111] p-5 space-y-3 hover:border-[#315EAA] transition-colors"
            >
              <div className="flex items-center justify-between text-[#A3A3A3]">
                <span className="font-mono-label text-[10px]">{c.label}</span>
                <Icon className="w-4 h-4 text-[#315EAA]" />
              </div>
              <div className="font-display text-4xl text-[#F5F5F0]">
                {c.value}
              </div>
              <p className="text-xs text-[#A3A3A3]">{c.sub}</p>
            </Link>
          );
        })}

        <div className="border border-[#262626] bg-[#111111] p-5 space-y-3">
          <div className="flex items-center justify-between text-[#A3A3A3]">
            <span className="font-mono-label text-[10px]">Draft vs Published</span>
            <Activity className="w-4 h-4 text-[#315EAA]" />
          </div>
          <div className="font-display text-4xl text-[#F5F5F0]">
            {stats.publishedContent} / {stats.draftContent}
          </div>
          <p className="text-xs text-[#A3A3A3]">
            Published records vs unpublished drafts
          </p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="border border-[#262626] bg-[#111111]">
        <div className="px-6 py-4 border-b border-[#262626] flex items-center justify-between">
          <h2 className="font-display text-2xl text-[#F5F5F0]">
            Recent Admin Activity
          </h2>
          <Link
            href="/admin/logs"
            className="text-xs font-mono-label text-[#315EAA] hover:underline"
          >
            View All Logs ↗
          </Link>
        </div>

        {stats.recentActivities.length === 0 ? (
          <p className="p-6 text-xs text-[#A3A3A3]">
            No activity recorded yet. Changes you make in the CMS appear here.
          </p>
        ) : (
          <div className="divide-y divide-[#262626]">
            {stats.recentActivities.map((log) => (
              <div
                key={log.id}
                className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 font-mono-label text-[10px] border border-[#262626] text-[#315EAA]">
                    {log.action}
                  </span>
                  <span className="text-[#F5F5F0]">{log.entity_type}</span>
                  {log.entity_label ? (
                    <span className="text-[#A3A3A3]">· {log.entity_label}</span>
                  ) : null}
                </div>
                <div className="text-[#A3A3A3] font-mono-label text-[10px]">
                  {log.user_email} ·{" "}
                  {new Date(log.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
