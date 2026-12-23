import fs from "node:fs";
import path from "node:path";
import { getSupabaseAdminClient } from "../src/lib/db/supabase-client";

const seedPath = path.resolve("supabase/umer_portfolio_full_seed.sql");
const sql = fs.readFileSync(seedPath, "utf8");

function splitTopLevel(value: string, separator = ","): string[] {
  const parts: string[] = [];
  let start = 0;
  let quote: "'" | '"' | null = null;
  let depth = 0;
  for (let i = 0; i < value.length; i++) {
    const char = value[i];
    if (quote) {
      if (char === quote) {
        if (quote === "'" && value[i + 1] === "'") i++;
        else quote = null;
      }
      continue;
    }
    if (char === "'" || char === '"') quote = char;
    else if (char === "(") depth++;
    else if (char === ")") depth--;
    else if (char === separator && depth === 0) {
      parts.push(value.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(value.slice(start).trim());
  return parts;
}

function parseSqlValue(raw: string): unknown {
  let value = raw.trim().replace(/::jsonb$/i, "").trim();
  if (/^null$/i.test(value)) return null;
  if (/^true$/i.test(value)) return true;
  if (/^false$/i.test(value)) return false;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  if (value.startsWith("'") && value.endsWith("'")) {
    const text = value.slice(1, -1).replace(/''/g, "'");
    if (text.startsWith("[") || text.startsWith("{")) {
      try { return JSON.parse(text); } catch { return text; }
    }
    return text;
  }
  return value;
}

function extractRows(valuesText: string): unknown[][] {
  const rows: unknown[][] = [];
  let depth = 0;
  let start = -1;
  let quote: "'" | '"' | null = null;
  for (let i = 0; i < valuesText.length; i++) {
    const char = valuesText[i];
    if (quote) {
      if (char === quote) {
        if (quote === "'" && valuesText[i + 1] === "'") i++;
        else quote = null;
      }
      continue;
    }
    if (char === "'" || char === '"') quote = char;
    else if (char === "(") {
      if (depth === 0) start = i + 1;
      depth++;
    } else if (char === ")") {
      depth--;
      if (depth === 0 && start >= 0) {
        const tuple = valuesText.slice(start, i);
        rows.push(splitTopLevel(tuple).map(parseSqlValue));
        start = -1;
      }
    }
  }
  return rows;
}

async function main() {
  const sb = getSupabaseAdminClient();
  const insertRegex = /INSERT INTO\s+([a-zA-Z0-9_]+)\s*\(([^)]+)\)\s*VALUES\s*([\s\S]*?);/gi;
  let match: RegExpExecArray | null;
  let total = 0;

  while ((match = insertRegex.exec(sql)) !== null) {
    const table = match[1];
    if (table === "admin_users") continue;

    const columns = match[2].split(",").map((column) => column.trim());
    const rows = extractRows(match[3].split(/\nON CONFLICT/i)[0]);
    if (!rows.length) continue;

    const records = rows.map((row) => {
      const record: Record<string, unknown> = {};
      columns.forEach((column, index) => {
        record[column] = row[index] ?? null;
      });
      return record;
    });

    let onConflict = "id";
    if (table === "admin_roles") {
      for (const role of records) {
        const slug = String(role.slug);
        const existing = await sb.from("admin_roles").select("id").eq("slug", slug).maybeSingle();
        if (existing.data) {
          const { error: updateError } = await sb.from("admin_roles").update({
            name: role.name,
            description: role.description,
            permissions: role.permissions,
            is_system: role.is_system,
          }).eq("slug", slug);
          if (updateError) throw new Error(`Seed failed for admin_roles: ${updateError.message}`);
        } else {
          const { error: insertError } = await sb.from("admin_roles").insert(role);
          if (insertError) throw new Error(`Seed failed for admin_roles: ${insertError.message}`);
        }
      }
      total += records.length;
      console.log(`Seeded ${records.length} rows into admin_roles`);
      continue;
    }
    if (table === "section_settings") onConflict = "section_key";
    if (table === "navigation_items" || table === "social_links" || table === "seo_pages") onConflict = "id";

    const { error } = await sb.from(table).upsert(records, { onConflict });
    if (error) {
      console.error(`Seed failed for ${table}: ${error.message}`);
      process.exitCode = 1;
      continue;
    }
    total += records.length;
    console.log(`Seeded ${records.length} rows into ${table}`);
  }

  console.log(`Full SQL seed applied: ${total} rows`);

  // Project fallback handling
  const projectRows = [
    { id:"30000000-0000-4000-8000-000000000001", slug:"toolscase", title:"Toolscase", subtitle:"A collection of practical digital tools", category:"Product Ecosystem", short_description:"A product hub bringing multiple useful online tools together in one ecosystem.", full_case_study:"Toolscase is a multi-product ecosystem focused on making practical digital utilities accessible through a unified platform.", challenge:"Presenting multiple independent utilities with a consistent product experience.", solution:"A shared product identity and discovery experience across a growing set of tools.", responsibilities:["Product planning and coordination","Technical problem-solving","Cross-functional collaboration"], outcomes:[], technical_architecture:"Web-based product ecosystem", team_info:"Cross-functional product contributors", role:"Project / Product Coordination", duration:"Ongoing", live_url:"https://toolscase.com", github_url:"", cover_image_url:"", demo_video_url:"", gallery_urls:[], technologies:["Product Strategy","Web Development","SaaS","User Experience"], is_featured:true, status:"published", sort_order:1, seo_title:"Toolscase | Digital Tools Ecosystem", seo_description:"A collection of practical digital tools in one ecosystem." },
    { id:"30000000-0000-4000-8000-000000000002", slug:"timetracker", title:"TimeTracker", subtitle:"Time tracking for software teams", category:"SaaS", short_description:"A time-tracking product concept for software houses and distributed teams.", full_case_study:"TimeTracker is positioned for software teams that need a practical way to track work and understand team activity.", challenge:"Teams need a clear workflow for tracking work and reviewing productivity.", solution:"A focused time-tracking experience with plans for team workflows and integrations.", responsibilities:["Product planning","Feature coordination","Technical collaboration"], outcomes:[], technical_architecture:"Web application with desktop platform support", team_info:"Product team", role:"Project / Product Coordination", duration:"Ongoing", live_url:"https://timetracker.toolscase.com", github_url:"", cover_image_url:"", demo_video_url:"", gallery_urls:[], technologies:["SaaS","Time Tracking","Product Management"], is_featured:true, status:"published", sort_order:2, seo_title:"TimeTracker | Toolscase", seo_description:"Time tracking product for software teams." },
    { id:"30000000-0000-4000-8000-000000000003", slug:"kaar4u", title:"Kaar4U", subtitle:"Automotive services platform", category:"Web & Mobile", short_description:"A web and mobile application project with a Laravel API and cross-platform mobile client.", full_case_study:"Kaar4U combines a Laravel backend, a Next.js web experience, and a Capacitor-based Android application.", challenge:"Coordinating a multi-client application with backend, web, and mobile components.", solution:"A connected API and client architecture with cloud object storage.", responsibilities:["Backend and API development","Web and mobile integration","Deployment and troubleshooting"], outcomes:[], technical_architecture:"Laravel API, Next.js frontend, Capacitor Android app, AWS S3 storage.", team_info:"Development team", role:"Software Engineer / Technical Contributor", duration:"Ongoing", live_url:"https://kaar4u.com", github_url:"", cover_image_url:"", demo_video_url:"", gallery_urls:[], technologies:["Laravel","PHP","Next.js","Capacitor","Android","AWS S3"], is_featured:true, status:"published", sort_order:3, seo_title:"Kaar4U | Web and Mobile Platform", seo_description:"A web and mobile application project." },
    { id:"30000000-0000-4000-8000-000000000004", slug:"silksoul", title:"SilkSoul", subtitle:"Natural hair care e-commerce", category:"E-commerce", short_description:"An e-commerce storefront and admin experience for natural hair care products.", full_case_study:"SilkSoul is built with a modern storefront and an admin workflow for managing products, inventory, orders, quotations, receipts, reviews, and team access.", challenge:"Managing storefront content and operational workflows in one system.", solution:"A Next.js and Supabase application with customer-facing and admin experiences.", responsibilities:["Application architecture","Frontend development","Supabase integration","Admin workflow implementation"], outcomes:[], technical_architecture:"Next.js, TypeScript, Tailwind CSS, Supabase.", team_info:"Project contributors", role:"Full-Stack Developer", duration:"Project-based", live_url:"https://silk-soul-app-gdw5.vercel.app", github_url:"", cover_image_url:"", demo_video_url:"", gallery_urls:[], technologies:["Next.js","TypeScript","Tailwind CSS","Supabase"], is_featured:true, status:"published", sort_order:4, seo_title:"SilkSoul | E-commerce Platform", seo_description:"E-commerce storefront and admin platform." },
    { id:"30000000-0000-4000-8000-000000000005", slug:"unova", title:"Unova", subtitle:"Digital solutions and growth agency", category:"Agency", short_description:"A digital agency focused on design, development, and digital growth services.", full_case_study:"Unova is an agency initiative covering web development, UI/UX, graphic design, brand identity, SEO, and social media services.", challenge:"Bringing creative, technical, and growth services together under one agency identity.", solution:"A service-led digital agency presence and project portfolio.", responsibilities:["Agency direction","Solution planning","Client and project coordination"], outcomes:[], technical_architecture:"Agency website and digital delivery workflows.", team_info:"Agency collaborators", role:"Founder", duration:"Ongoing", live_url:"https://unova.netlify.app", github_url:"https://github.com/umer-sulehri/unova.git", cover_image_url:"", demo_video_url:"", gallery_urls:[], technologies:["Next.js","Supabase","UI/UX","Web Development","Digital Marketing"], is_featured:true, status:"published", sort_order:5, seo_title:"Unova | Digital Agency", seo_description:"Digital solutions, design, development, and growth services." }
  ];
  const { error: projectError } = await sb.from("projects").upsert(projectRows, { onConflict: "id" });
  if (projectError) throw new Error(`Seed failed for projects: ${projectError.message}`);
  total += projectRows.length;
  console.log(`Seeded ${projectRows.length} rows into projects`);

  console.log(`Full seed process completed: ${total} rows`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
