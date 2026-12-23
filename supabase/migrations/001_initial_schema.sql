-- ==============================================================================
-- Muhammad Umer Sulehri — Personal Portfolio & Admin CMS
-- PostgreSQL / Supabase Migration 001: Complete Normalized Schema + RLS Policies
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. Admin Roles, Users, Sessions & Activity Logs (RBAC & Security)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS admin_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_system BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE, -- Maps to auth.users(id) when using Supabase Auth
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  password_hash TEXT, -- Used for local/hybrid credential verification if needed
  role_id UUID NOT NULL REFERENCES admin_roles(id) ON DELETE RESTRICT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  ip_address TEXT DEFAULT '',
  user_agent TEXT DEFAULT '',
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  user_email TEXT NOT NULL DEFAULT 'system',
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT DEFAULT '',
  entity_label TEXT DEFAULT '',
  details JSONB DEFAULT '{}'::jsonb,
  ip_address TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_entity ON activity_logs(entity_type, entity_id);

-- ------------------------------------------------------------------------------
-- 2. Profiles, Site Settings, Theme Settings, Sections, Navigation & Socials
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  headline TEXT NOT NULL DEFAULT '',
  subheadline TEXT NOT NULL DEFAULT '',
  short_bio TEXT NOT NULL DEFAULT '',
  tagline TEXT NOT NULL DEFAULT '',
  alternative_tagline TEXT NOT NULL DEFAULT '',
  positioning_pillars JSONB NOT NULL DEFAULT '[]'::jsonb,
  location TEXT NOT NULL DEFAULT '',
  availability_status TEXT NOT NULL DEFAULT 'available' CHECK (availability_status IN ('available', 'selective', 'unavailable', 'hidden')),
  availability_text TEXT NOT NULL DEFAULT 'Available for select engineering & leadership collaborations',
  profile_image_url TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  whatsapp TEXT NOT NULL DEFAULT '',
  linkedin_url TEXT NOT NULL DEFAULT '',
  github_url TEXT NOT NULL DEFAULT '',
  portfolio_url TEXT NOT NULL DEFAULT '',
  about_intro TEXT NOT NULL DEFAULT '',
  about_story TEXT NOT NULL DEFAULT '',
  about_philosophy TEXT NOT NULL DEFAULT '',
  about_mission TEXT NOT NULL DEFAULT '',
  about_vision TEXT NOT NULL DEFAULT '',
  about_blocks JSONB NOT NULL DEFAULT '[]'::jsonb,
  hero_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  og_image_url TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_name TEXT NOT NULL DEFAULT 'Muhammad Umer Sulehri',
  site_tagline TEXT NOT NULL DEFAULT 'Building Technology. Leading Teams. Creating Impact.',
  logo_text TEXT NOT NULL DEFAULT 'Umer Sulehri',
  logo_image_url TEXT NOT NULL DEFAULT '',
  favicon_url TEXT NOT NULL DEFAULT '',
  footer_text TEXT NOT NULL DEFAULT '',
  footer_copyright TEXT NOT NULL DEFAULT '',
  motion_enabled_default BOOLEAN NOT NULL DEFAULT TRUE,
  maintenance_mode BOOLEAN NOT NULL DEFAULT FALSE,
  robots_index BOOLEAN NOT NULL DEFAULT TRUE,
  seo_default_title TEXT NOT NULL DEFAULT '',
  seo_default_description TEXT NOT NULL DEFAULT '',
  seo_default_og_image TEXT NOT NULL DEFAULT '',
  canonical_base_url TEXT NOT NULL DEFAULT '',
  show_email_public BOOLEAN NOT NULL DEFAULT TRUE,
  show_phone_public BOOLEAN NOT NULL DEFAULT FALSE,
  public_contact_email TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS theme_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  active_preset TEXT NOT NULL DEFAULT 'editorial-noir',
  mode TEXT NOT NULL DEFAULT 'dark' CHECK (mode IN ('dark', 'light')),
  bg_color TEXT NOT NULL DEFAULT '#080808',
  surface_color TEXT NOT NULL DEFAULT '#171717',
  text_primary TEXT NOT NULL DEFAULT '#F5F5F0',
  text_secondary TEXT NOT NULL DEFAULT '#A3A3A3',
  accent_color TEXT NOT NULL DEFAULT '#315EAA',
  border_color TEXT NOT NULL DEFAULT '#262626',
  font_display TEXT NOT NULL DEFAULT 'Instrument Serif',
  font_sans TEXT NOT NULL DEFAULT 'Inter',
  font_mono TEXT NOT NULL DEFAULT 'JetBrains Mono',
  heading_scale TEXT NOT NULL DEFAULT 'editorial' CHECK (heading_scale IN ('compact', 'standard', 'editorial', 'dramatic')),
  body_scale TEXT NOT NULL DEFAULT 'standard' CHECK (body_scale IN ('compact', 'standard', 'relaxed')),
  border_radius TEXT NOT NULL DEFAULT 'sharp' CHECK (border_radius IN ('sharp', 'subtle', 'rounded', 'pill')),
  section_spacing TEXT NOT NULL DEFAULT 'generous' CHECK (section_spacing IN ('compact', 'standard', 'generous')),
  container_max_width TEXT NOT NULL DEFAULT '1380px',
  nav_style TEXT NOT NULL DEFAULT 'sticky-minimal' CHECK (nav_style IN ('sticky-minimal', 'floating-pill', 'static-editorial')),
  button_style TEXT NOT NULL DEFAULT 'editorial-outline' CHECK (button_style IN ('editorial-outline', 'solid-accent', 'minimal-underline')),
  animation_speed TEXT NOT NULL DEFAULT 'subtle' CHECK (animation_speed IN ('none', 'subtle', 'fluid')),
  respect_reduced_motion BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS section_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL DEFAULT '',
  subtitle TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  show_in_nav BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  layout_variant TEXT NOT NULL DEFAULT 'default',
  background_style TEXT NOT NULL DEFAULT 'default',
  typography_scale TEXT NOT NULL DEFAULT 'default',
  spacing_variant TEXT NOT NULL DEFAULT 'default',
  display_limit INTEGER NOT NULL DEFAULT 6,
  cta_label TEXT NOT NULL DEFAULT '',
  cta_url TEXT NOT NULL DEFAULT '',
  responsive_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS navigation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL,
  href TEXT NOT NULL,
  is_external BOOLEAN NOT NULL DEFAULT FALSE,
  open_in_new_tab BOOLEAN NOT NULL DEFAULT FALSE,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  location TEXT NOT NULL DEFAULT 'header' CHECK (location IN ('header', 'footer', 'both')),
  badge_text TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS social_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT NOT NULL,
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  icon_name TEXT NOT NULL DEFAULT 'link',
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  show_in_hero BOOLEAN NOT NULL DEFAULT TRUE,
  show_in_footer BOOLEAN NOT NULL DEFAULT TRUE,
  show_in_contact BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. Portfolio Core Content Tables
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Software Engineering',
  short_description TEXT NOT NULL DEFAULT '',
  full_case_study TEXT NOT NULL DEFAULT '',
  challenge TEXT NOT NULL DEFAULT '',
  solution TEXT NOT NULL DEFAULT '',
  responsibilities JSONB NOT NULL DEFAULT '[]'::jsonb,
  outcomes JSONB NOT NULL DEFAULT '[]'::jsonb,
  technical_architecture TEXT NOT NULL DEFAULT '',
  team_info TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT '',
  duration TEXT NOT NULL DEFAULT '',
  live_url TEXT NOT NULL DEFAULT '',
  github_url TEXT NOT NULL DEFAULT '',
  cover_image_url TEXT NOT NULL DEFAULT '',
  demo_video_url TEXT NOT NULL DEFAULT '',
  gallery_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  technologies JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  og_image_url TEXT NOT NULL DEFAULT '',
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_status_order ON projects(status, sort_order);

CREATE TABLE IF NOT EXISTS experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  organization TEXT NOT NULL,
  organization_logo_url TEXT NOT NULL DEFAULT '',
  organization_url TEXT NOT NULL DEFAULT '',
  position TEXT NOT NULL,
  employment_type TEXT NOT NULL DEFAULT 'Full-time',
  location TEXT NOT NULL DEFAULT '',
  start_date TEXT NOT NULL DEFAULT '',
  end_date TEXT NOT NULL DEFAULT '',
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  description TEXT NOT NULL DEFAULT '',
  responsibilities JSONB NOT NULL DEFAULT '[]'::jsonb,
  achievements JSONB NOT NULL DEFAULT '[]'::jsonb,
  skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution TEXT NOT NULL,
  degree TEXT NOT NULL,
  field_of_study TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  start_date TEXT NOT NULL DEFAULT '',
  end_date TEXT NOT NULL DEFAULT '',
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  description TEXT NOT NULL DEFAULT '',
  supervisor TEXT NOT NULL DEFAULT '',
  grade_or_status TEXT NOT NULL DEFAULT '',
  institution_logo_url TEXT NOT NULL DEFAULT '',
  supporting_doc_url TEXT NOT NULL DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  participation_type TEXT NOT NULL DEFAULT 'attended' CHECK (
    participation_type IN (
      'attended', 'organized', 'co_organized', 'hosted', 'co_hosted',
      'speaker', 'workshop_instructor', 'volunteer', 'community_leadership'
    )
  ),
  category TEXT NOT NULL DEFAULT 'Community Event',
  organizer TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT '',
  role_responsibilities JSONB NOT NULL DEFAULT '[]'::jsonb,
  event_date TEXT NOT NULL DEFAULT '',
  display_date TEXT NOT NULL DEFAULT '',
  duration TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  venue TEXT NOT NULL DEFAULT '',
  theme TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  topics_covered JSONB NOT NULL DEFAULT '[]'::jsonb,
  skills_learned JSONB NOT NULL DEFAULT '[]'::jsonb,
  speakers JSONB NOT NULL DEFAULT '[]'::jsonb,
  collaborators JSONB NOT NULL DEFAULT '[]'::jsonb,
  event_url TEXT NOT NULL DEFAULT '',
  registration_url TEXT NOT NULL DEFAULT '',
  linkedin_post_url TEXT NOT NULL DEFAULT '',
  logo_url TEXT NOT NULL DEFAULT '',
  cover_image_url TEXT NOT NULL DEFAULT '',
  video_url TEXT NOT NULL DEFAULT '',
  gallery_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  certificate_url TEXT NOT NULL DEFAULT '',
  slides_url TEXT NOT NULL DEFAULT '',
  attendance_proof_url TEXT NOT NULL DEFAULT '',
  related_project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  issuer TEXT NOT NULL,
  issue_date TEXT NOT NULL DEFAULT '',
  expiry_date TEXT NOT NULL DEFAULT '',
  credential_id TEXT NOT NULL DEFAULT '',
  credential_url TEXT NOT NULL DEFAULT '',
  certificate_image_url TEXT NOT NULL DEFAULT '',
  certificate_pdf_url TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  related_event_id UUID REFERENCES events(id) ON DELETE SET NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS timeline_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  entry_type TEXT NOT NULL DEFAULT 'milestone' CHECK (
    entry_type IN (
      'education', 'career', 'product_launch', 'promotion',
      'certification', 'community', 'event', 'award', 'milestone'
    )
  ),
  date_precision TEXT NOT NULL DEFAULT 'year' CHECK (date_precision IN ('year', 'month', 'exact')),
  event_date TEXT NOT NULL DEFAULT '',
  display_date TEXT NOT NULL DEFAULT '',
  organization TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  image_url TEXT NOT NULL DEFAULT '',
  video_url TEXT NOT NULL DEFAULT '',
  related_project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  related_certificate_id UUID REFERENCES certifications(id) ON DELETE SET NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'professional',
  organization TEXT NOT NULL DEFAULT '',
  achieved_date TEXT NOT NULL DEFAULT '',
  display_date TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  verification_url TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  certificate_id UUID REFERENCES certifications(id) ON DELETE SET NULL,
  video_url TEXT NOT NULL DEFAULT '',
  related_project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  related_experience_id UUID REFERENCES experiences(id) ON DELETE SET NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS skill_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES skill_categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  proficiency_label TEXT NOT NULL DEFAULT '',
  icon_name TEXT NOT NULL DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS speaking_engagements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  event_name TEXT NOT NULL DEFAULT '',
  engagement_type TEXT NOT NULL DEFAULT 'talk',
  role TEXT NOT NULL DEFAULT '',
  event_date TEXT NOT NULL DEFAULT '',
  display_date TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  organizer TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  topics JSONB NOT NULL DEFAULT '[]'::jsonb,
  slides_url TEXT NOT NULL DEFAULT '',
  video_url TEXT NOT NULL DEFAULT '',
  event_url TEXT NOT NULL DEFAULT '',
  cover_image_url TEXT NOT NULL DEFAULT '',
  related_event_id UUID REFERENCES events(id) ON DELETE SET NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 4. Media Library, Albums, Project Media, Blog, Testimonials, Resumes & Contact
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS media_albums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'General',
  cover_image_url TEXT NOT NULL DEFAULT '',
  event_date TEXT NOT NULL DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  file_name TEXT NOT NULL DEFAULT '',
  storage_path TEXT NOT NULL DEFAULT '',
  public_url TEXT NOT NULL DEFAULT '',
  thumbnail_url TEXT NOT NULL DEFAULT '',
  media_type TEXT NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video', 'document')),
  source_type TEXT NOT NULL DEFAULT 'upload' CHECK (source_type IN ('upload', 'youtube', 'vimeo', 'external')),
  embed_url TEXT NOT NULL DEFAULT '',
  mime_type TEXT NOT NULL DEFAULT '',
  file_size_bytes BIGINT NOT NULL DEFAULT 0,
  width INTEGER DEFAULT 0,
  height INTEGER DEFAULT 0,
  duration_seconds INTEGER DEFAULT 0,
  alt_text TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'General',
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  year TEXT NOT NULL DEFAULT '',
  related_project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  related_event_id UUID REFERENCES events(id) ON DELETE SET NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  uploaded_by UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media_album_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id UUID NOT NULL REFERENCES media_albums(id) ON DELETE CASCADE,
  media_asset_id UUID NOT NULL REFERENCES media_assets(id) ON DELETE CASCADE,
  caption_override TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(album_id, media_asset_id)
);

CREATE TABLE IF NOT EXISTS project_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  media_asset_id UUID REFERENCES media_assets(id) ON DELETE SET NULL,
  media_url TEXT NOT NULL,
  media_type TEXT NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video')),
  caption TEXT NOT NULL DEFAULT '',
  alt_text TEXT NOT NULL DEFAULT '',
  is_cover BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  cover_image_url TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Engineering',
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  reading_time_minutes INTEGER NOT NULL DEFAULT 4,
  related_project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'scheduled', 'archived')),
  scheduled_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  og_image_url TEXT NOT NULL DEFAULT '',
  author_id UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL DEFAULT '',
  author_organization TEXT NOT NULL DEFAULT '',
  author_avatar_url TEXT NOT NULL DEFAULT '',
  quote TEXT NOT NULL,
  relationship TEXT NOT NULL DEFAULT '',
  source_url TEXT NOT NULL DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  role_focus TEXT NOT NULL DEFAULT '',
  file_url TEXT NOT NULL,
  file_name TEXT NOT NULL DEFAULT '',
  file_size_bytes BIGINT NOT NULL DEFAULT 0,
  version_label TEXT NOT NULL DEFAULT 'v1.0',
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  download_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  download_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contact_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT NOT NULL DEFAULT '',
  inquiry_type TEXT NOT NULL DEFAULT 'general',
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'replied', 'archived')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  internal_notes TEXT NOT NULL DEFAULT '',
  ip_hash TEXT NOT NULL DEFAULT '',
  user_agent TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS seo_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_path TEXT NOT NULL UNIQUE,
  page_title TEXT NOT NULL DEFAULT '',
  meta_description TEXT NOT NULL DEFAULT '',
  og_title TEXT NOT NULL DEFAULT '',
  og_description TEXT NOT NULL DEFAULT '',
  og_image_url TEXT NOT NULL DEFAULT '',
  canonical_url TEXT NOT NULL DEFAULT '',
  no_index BOOLEAN NOT NULL DEFAULT FALSE,
  structured_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 1,
  window_start TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 5. Row Level Security (Supabase Production Policies)
-- ------------------------------------------------------------------------------

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE theme_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE section_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE navigation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE education ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE timeline_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE speaking_engagements ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_album_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Helper function to check active admin role in Supabase
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM admin_users
    WHERE auth_user_id = auth.uid() AND is_active = TRUE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Public read policies for published/enabled content only
CREATE POLICY "Public read profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Public read site_settings" ON site_settings FOR SELECT USING (true);
CREATE POLICY "Public read theme_settings" ON theme_settings FOR SELECT USING (true);
CREATE POLICY "Public read section_settings" ON section_settings FOR SELECT USING (true);
CREATE POLICY "Public read navigation_items" ON navigation_items FOR SELECT USING (is_enabled = TRUE);
CREATE POLICY "Public read social_links" ON social_links FOR SELECT USING (is_enabled = TRUE);
CREATE POLICY "Public read published projects" ON projects FOR SELECT USING (status = 'published');
CREATE POLICY "Public read published experiences" ON experiences FOR SELECT USING (status = 'published');
CREATE POLICY "Public read published education" ON education FOR SELECT USING (status = 'published');
CREATE POLICY "Public read published events" ON events FOR SELECT USING (status = 'published');
CREATE POLICY "Public read published certifications" ON certifications FOR SELECT USING (status = 'published');
CREATE POLICY "Public read published timeline_events" ON timeline_events FOR SELECT USING (status = 'published');
CREATE POLICY "Public read published achievements" ON achievements FOR SELECT USING (status = 'published');
CREATE POLICY "Public read enabled skill_categories" ON skill_categories FOR SELECT USING (is_enabled = TRUE);
CREATE POLICY "Public read enabled skills" ON skills FOR SELECT USING (is_enabled = TRUE);
CREATE POLICY "Public read published speaking" ON speaking_engagements FOR SELECT USING (status = 'published');
CREATE POLICY "Public read published media_albums" ON media_albums FOR SELECT USING (status = 'published');
CREATE POLICY "Public read published media_assets" ON media_assets FOR SELECT USING (status = 'published');
CREATE POLICY "Public read media_album_items" ON media_album_items FOR SELECT USING (true);
CREATE POLICY "Public read project_media" ON project_media FOR SELECT USING (true);
CREATE POLICY "Public read published blog_posts" ON blog_posts FOR SELECT USING (status = 'published');
CREATE POLICY "Public read published testimonials" ON testimonials FOR SELECT USING (status = 'published');
CREATE POLICY "Public read published resumes" ON resumes FOR SELECT USING (status = 'published' AND download_enabled = TRUE);
CREATE POLICY "Public read seo_pages" ON seo_pages FOR SELECT USING (true);

-- Public can submit contact inquiries (validated server-side)
CREATE POLICY "Public insert contact_inquiries" ON contact_inquiries FOR INSERT WITH CHECK (true);

-- Authenticated active admins get full CRUD via server / RLS
CREATE POLICY "Admin full access profiles" ON profiles FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access site_settings" ON site_settings FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access theme_settings" ON theme_settings FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access section_settings" ON section_settings FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access navigation_items" ON navigation_items FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access social_links" ON social_links FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access projects" ON projects FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access project_media" ON project_media FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access experiences" ON experiences FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access education" ON education FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access events" ON events FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access certifications" ON certifications FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access timeline_events" ON timeline_events FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access achievements" ON achievements FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access skill_categories" ON skill_categories FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access skills" ON skills FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access speaking_engagements" ON speaking_engagements FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access media_albums" ON media_albums FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access media_assets" ON media_assets FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access media_album_items" ON media_album_items FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access blog_posts" ON blog_posts FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access testimonials" ON testimonials FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access resumes" ON resumes FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access contact_inquiries" ON contact_inquiries FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access seo_pages" ON seo_pages FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access admin_roles" ON admin_roles FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access admin_users" ON admin_users FOR ALL USING (public.is_active_admin());
CREATE POLICY "Admin full access activity_logs" ON activity_logs FOR ALL USING (public.is_active_admin());
