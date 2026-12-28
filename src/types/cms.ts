export type ContentStatus = "draft" | "published" | "archived";
export type BlogStatus = "draft" | "published" | "scheduled" | "archived";

export type ParticipationType =
  | "attended"
  | "organized"
  | "co_organized"
  | "hosted"
  | "co_hosted"
  | "speaker"
  | "workshop_instructor"
  | "volunteer"
  | "community_leadership";

export type TimelineEntryType =
  | "education"
  | "career"
  | "product_launch"
  | "promotion"
  | "certification"
  | "community"
  | "event"
  | "award"
  | "milestone";

export type Permission =
  | "dashboard:view"
  | "profile:manage"
  | "sections:manage"
  | "navigation:manage"
  | "projects:manage"
  | "experiences:manage"
  | "timeline:manage"
  | "achievements:manage"
  | "skills:manage"
  | "education:manage"
  | "certifications:manage"
  | "events:manage"
  | "speaking:manage"
  | "media:manage"
  | "albums:manage"
  | "blog:manage"
  | "testimonials:manage"
  | "resumes:manage"
  | "inquiries:manage"
  | "seo:manage"
  | "theme:manage"
  | "settings:manage"
  | "users:manage"
  | "roles:manage"
  | "logs:view"
  | "backup:manage"
  | "publish:content";

export interface HeroSettings {
  /** Numbers and registration settings per event id: see src/lib/site/events.ts */
  events?: Record<string, unknown>;
  layout: "editorial-split" | "centered-monolith" | "asymmetric-statement";
  alignment: "left" | "center";
  imagePosition: "right" | "left" | "background" | "hidden";
  backgroundStyle: "obsidian-grid" | "pure-noir" | "subtle-radial" | "editorial-lines";
  headlineSize: "standard" | "large" | "display";
  showProfileImage: boolean;
  showAvailability: boolean;
  showLocation: boolean;
  showPillars: boolean;
  showPrimaryCta: boolean;
  showSecondaryCta: boolean;
  showResumeCta: boolean;
  showSocials: boolean;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  /** Saved from /admin/site; read it through getSiteContent(). */
  site?: unknown;
}

export interface PositioningPillar {
  key: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  ctaLabel?: string;
  ctaUrl?: string;
}

export interface AboutBlock {
  id: string;
  title: string;
  subtitle?: string;
  content: string;
  imageUrl?: string;
  linkLabel?: string;
  linkUrl?: string;
  isEnabled: boolean;
}

export interface Profile {
  id: string;
  full_name: string;
  headline: string;
  subheadline: string;
  short_bio: string;
  tagline: string;
  alternative_tagline: string;
  positioning_pillars: PositioningPillar[];
  location: string;
  availability_status: "available" | "selective" | "unavailable" | "hidden";
  availability_text: string;
  profile_image_url: string;
  email: string;
  phone: string;
  whatsapp: string;
  linkedin_url: string;
  github_url: string;
  portfolio_url: string;
  about_intro: string;
  about_story: string;
  about_philosophy: string;
  about_mission: string;
  about_vision: string;
  about_blocks: AboutBlock[];
  hero_settings: HeroSettings;
  seo_title: string;
  seo_description: string;
  og_image_url: string;
  updated_at: string;
}

export interface SiteSettings {
  id: string;
  site_name: string;
  site_tagline: string;
  logo_text: string;
  logo_image_url: string;
  favicon_url: string;
  footer_text: string;
  footer_copyright: string;
  motion_enabled_default: boolean;
  maintenance_mode: boolean;
  robots_index: boolean;
  seo_default_title: string;
  seo_default_description: string;
  seo_default_og_image: string;
  canonical_base_url: string;
  show_email_public: boolean;
  show_phone_public: boolean;
  public_contact_email: string;
  updated_at: string;
}

export interface ThemeSettings {
  id: string;
  active_preset: string;
  mode: "dark" | "light";
  bg_color: string;
  surface_color: string;
  text_primary: string;
  text_secondary: string;
  accent_color: string;
  border_color: string;
  font_display: string;
  font_sans: string;
  font_mono: string;
  heading_scale: "compact" | "standard" | "editorial" | "dramatic";
  body_scale: "compact" | "standard" | "relaxed";
  border_radius: "sharp" | "subtle" | "rounded" | "pill";
  section_spacing: "compact" | "standard" | "generous";
  container_max_width: string;
  nav_style: "sticky-minimal" | "floating-pill" | "static-editorial";
  button_style: "editorial-outline" | "solid-accent" | "minimal-underline";
  animation_speed: "none" | "subtle" | "fluid";
  respect_reduced_motion: boolean;
  updated_at: string;
}

export interface SectionSetting {
  id: string;
  section_key: string;
  title: string;
  subtitle: string;
  description: string;
  is_enabled: boolean;
  show_in_nav: boolean;
  sort_order: number;
  layout_variant: string;
  background_style: string;
  typography_scale: string;
  spacing_variant: string;
  display_limit: number;
  cta_label: string;
  cta_url: string;
  responsive_config: Record<string, unknown>;
  updated_at: string;
}

export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  is_external: boolean;
  open_in_new_tab: boolean;
  is_enabled: boolean;
  location: "header" | "footer" | "both";
  badge_text: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  icon_name: string;
  is_enabled: boolean;
  show_in_hero: boolean;
  show_in_footer: boolean;
  show_in_contact: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  short_description: string;
  full_case_study: string;
  challenge: string;
  solution: string;
  responsibilities: string[];
  outcomes: string[];
  technical_architecture: string;
  team_info: string;
  role: string;
  duration: string;
  live_url: string;
  github_url: string;
  cover_image_url: string;
  demo_video_url: string;
  gallery_urls: string[];
  technologies: string[];
  is_featured: boolean;
  status: ContentStatus;
  sort_order: number;
  seo_title: string;
  seo_description: string;
  og_image_url: string;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Experience {
  id: string;
  slug: string;
  organization: string;
  organization_logo_url: string;
  organization_url: string;
  position: string;
  employment_type: string;
  location: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  description: string;
  responsibilities: string[];
  achievements: string[];
  skills: string[];
  is_featured: boolean;
  status: ContentStatus;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface TimelineEvent {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  entry_type: TimelineEntryType;
  date_precision: "year" | "month" | "exact";
  event_date: string;
  display_date: string;
  organization: string;
  location: string;
  description: string;
  highlights: string[];
  image_url: string;
  video_url: string;
  related_project_id: string | null;
  related_certificate_id: string | null;
  is_featured: boolean;
  status: ContentStatus;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Achievement {
  id: string;
  slug: string;
  title: string;
  category: string;
  organization: string;
  achieved_date: string;
  display_date: string;
  description: string;
  verification_url: string;
  image_url: string;
  certificate_id: string | null;
  video_url: string;
  related_project_id: string | null;
  related_experience_id: string | null;
  is_featured: boolean;
  status: ContentStatus;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  is_enabled: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Skill {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  proficiency_label: string;
  icon_name: string;
  is_featured: boolean;
  is_enabled: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field_of_study: string;
  location: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  description: string;
  supervisor: string;
  grade_or_status: string;
  institution_logo_url: string;
  supporting_doc_url: string;
  is_featured: boolean;
  status: ContentStatus;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Certification {
  id: string;
  slug: string;
  title: string;
  issuer: string;
  issue_date: string;
  expiry_date: string;
  credential_id: string;
  credential_url: string;
  certificate_image_url: string;
  certificate_pdf_url: string;
  description: string;
  related_event_id: string | null;
  is_featured: boolean;
  status: ContentStatus;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface EventItem {
  id: string;
  slug: string;
  title: string;
  participation_type: ParticipationType;
  category: string;
  organizer: string;
  role: string;
  role_responsibilities: string[];
  event_date: string;
  display_date: string;
  duration: string;
  location: string;
  venue: string;
  theme: string;
  description: string;
  topics_covered: string[];
  skills_learned: string[];
  speakers: string[];
  collaborators: string[];
  event_url: string;
  registration_url: string;
  linkedin_post_url: string;
  logo_url: string;
  cover_image_url: string;
  video_url: string;
  gallery_urls: string[];
  certificate_url: string;
  slides_url: string;
  attendance_proof_url: string;
  related_project_id: string | null;
  is_featured: boolean;
  status: ContentStatus;
  sort_order: number;
  seo_title: string;
  seo_description: string;
  created_at: string;
  updated_at: string;
}

export interface SpeakingEngagement {
  id: string;
  slug: string;
  title: string;
  event_name: string;
  engagement_type: string;
  role: string;
  event_date: string;
  display_date: string;
  location: string;
  organizer: string;
  description: string;
  topics: string[];
  slides_url: string;
  video_url: string;
  event_url: string;
  cover_image_url: string;
  related_event_id: string | null;
  is_featured: boolean;
  status: ContentStatus;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface MediaAlbum {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  cover_image_url: string;
  event_date: string;
  is_featured: boolean;
  status: ContentStatus;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface MediaAsset {
  id: string;
  title: string;
  file_name: string;
  storage_path: string;
  public_url: string;
  thumbnail_url: string;
  media_type: "image" | "video" | "document";
  source_type: "upload" | "youtube" | "vimeo" | "external";
  embed_url: string;
  mime_type: string;
  file_size_bytes: number;
  width: number;
  height: number;
  duration_seconds: number;
  alt_text: string;
  caption: string;
  description: string;
  category: string;
  tags: string[];
  year: string;
  related_project_id: string | null;
  related_event_id: string | null;
  is_featured: boolean;
  status: ContentStatus;
  sort_order: number;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface MediaAlbumItem {
  id: string;
  album_id: string;
  media_asset_id: string;
  caption_override: string;
  sort_order: number;
  created_at: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_image_url: string;
  category: string;
  tags: string[];
  reading_time_minutes: number;
  related_project_id: string | null;
  is_featured: boolean;
  status: BlogStatus;
  scheduled_at: string | null;
  published_at: string | null;
  seo_title: string;
  seo_description: string;
  og_image_url: string;
  author_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Testimonial {
  id: string;
  author_name: string;
  author_role: string;
  author_organization: string;
  author_avatar_url: string;
  quote: string;
  relationship: string;
  source_url: string;
  is_featured: boolean;
  status: ContentStatus;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ResumeItem {
  id: string;
  title: string;
  role_focus: string;
  file_url: string;
  file_name: string;
  file_size_bytes: number;
  version_label: string;
  is_active: boolean;
  download_enabled: boolean;
  download_count: number;
  status: ContentStatus;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  company: string;
  inquiry_type: string;
  subject: string;
  message: string;
  status: "new" | "in_review" | "replied" | "archived";
  is_read: boolean;
  internal_notes: string;
  ip_hash: string;
  user_agent: string;
  created_at: string;
  updated_at: string;
}

export interface SeoPage {
  id: string;
  route_path: string;
  page_title: string;
  meta_description: string;
  og_title: string;
  og_description: string;
  og_image_url: string;
  canonical_url: string;
  no_index: boolean;
  structured_data: Record<string, unknown>;
  updated_at: string;
}

export interface AdminRole {
  id: string;
  name: string;
  slug: string;
  description: string;
  permissions: Permission[];
  is_system: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role_id: string;
  role?: AdminRole;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string | null;
  user_email: string;
  action: string;
  entity_type: string;
  entity_id: string;
  entity_label: string;
  details: Record<string, unknown>;
  ip_address: string;
  created_at: string;
}
