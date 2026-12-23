# Changelog — Elinboend Bridal Admin

All notable changes to **Elinboend Bridal Admin Panel** are documented in this file.

## [0.8.1] - 2026-12-24
### Fixed
- **Photo Selection**: Fixed photos selected from a device not being processed in the product gallery.

## [0.8.0] - 2026-12-24
### Improved
- **Product Specification Visibility**: Independently choose whether Silhouette and Occasion appear on the storefront.
- **Backward Compatibility**: Existing products stay visible by default; added a Supabase migration for the visibility settings.

## [0.7.0] - 2026-12-24
### Improved
- **Product Specifications**: Silhouette and Occasion are optional and accept custom text, with existing values available as suggestions.
- **Catalog Display**: Custom values are searchable/filterable and blank optional fields no longer show empty badges or fallback labels.

## [0.6.0] - 2026-12-24
### Added
- **Visual Article Editor**: Write directly in a formatted canvas with familiar bold, italic, headings, quotes, lists, links, dividers, and WhatsApp CTA controls.
- **Markdown Compatibility**: Keep the existing Markdown database format while hiding its syntax from authors; sanitize rich text pasted from other editors.

## [0.5.1] - 2026-12-24
### Fixed
- **Article Formatting**: Render stored Markdown as polished content in the live editor preview and article preview modal.
- **Safe Links and Images**: Render article content as React elements and reject unsafe URL protocols.

## [0.5.0] - 2026-12-24
### Product Media
- **Photo Gallery**: Add up to 8 photos per product, reorder them, choose a cover, replace, or remove individual photos.
- **Product Video**: Upload one MP4/WebM video (20 MB maximum, 30 seconds maximum) with an in-form preview.
- **Supabase Storage**: Added a nullable `video_url` product column and migration; existing image arrays remain unchanged.

## [0.4.0] - 2026-12-24
### Simplified Product Catalog
- **Rental-Only Catalog**: Removed Custom Made-to-Measure Purchase pricing and Luxury Fabric & Beadwork controls/details from the admin product experience.
- **Purchase Availability Disabled**: Admin-created and updated products are no longer available for purchase. A Supabase migration disables availability for existing products without deleting historical price values.

## [0.3.4] - 2026-11-23
### Mobile UI/UX Improvement
- **2-Column Mobile Grid (`Products` & `Articles`)**: Switched the mobile catalog and journal cards from 1-column to a clean 2-column grid layout following the Kembang Seladang mobile design, drastically reducing scroll length.
- **Thumb-Friendly Card Footer & Floating Quick-Add (`+`)**: Added full-width bordered bottom action bars (`View`, `Edit`, `Delete`) on each card and a floating mobile `+` button for instant gown or article creation from any scroll position.

## [0.3.3] - 2026-11-23
### Simplified (5-Step Algorithm)
- **Focused Navigation (`Products` & `Articles & Blog`)**: Removed the `Dashboard` tab from the sidebar and mobile navigation bar and set `/products` as the default landing screen after sign-in for streamlined client handover.

## [0.3.2] - 2026-11-23
### Fixed
- **Zero-Config Storefront & Admin Supabase Fallback**: Added built-in fallback for the public Supabase project URL (`https://atbnjwuuzylbalibqrwo.supabase.co`) and publishable key (`sb_publishable_...`) in `src/lib/supabase.ts` across both repositories so Vercel production builds never fall back to static mock data if env vars were not yet applied to the storefront project.
- **Storefront Newest Sort Order**: Fixed `CatalogSection.tsx` in `Elinboendbridal` so `SORT BY: NEWEST` preserves Supabase's `created_at DESC` ordering instead of sorting by random UUID strings.

## [0.3.1] - 2026-11-09
### Fixed & Improved
- **Automatic Storefront Refresh**: Added `products` and `articles` to the Supabase Realtime publication and connected the storefront article query to live changes.
- **Empty Database Handling**: A genuinely empty Supabase table now stays empty instead of displaying mock catalog content.
- **Visibility State Reconciliation**: Storefront queries recheck every 30 seconds while the tab is active so RLS-hidden publish/unpublish transitions are reflected.
- **Database Setup Guide**: Expanded the Indonesian setup walkthrough with RLS, Auth, Realtime, Vercel, and end-to-end verification steps.
- **Credential Hygiene**: Removed the database password from `.env.example`; rotate the password if it was used outside this local project.

## [0.3.0] - 2026-11-09
### Added & Synchronized
- **Shared Server Database Architecture**: Configured a unified PostgreSQL server database schema (`supabase/schema.sql`) and initial catalog seed (`supabase/seed.sql`) shared by both `admin.elinboendbridal.com` and `www.elinboendbridal.com` on Supabase free tier.
- **Server Media Storage**: Gown photos and article cover uploads now store directly in Supabase Storage bucket (`media/products` and `media/articles`) with public CDN URLs instead of base64 data URLs.
- **Storefront Real-time Sync**: Updated `Elinboendbridal` storefront (`CatalogSection`, `ProductDetail`, `Home`, `Articles`, `ArticleDetail`) to fetch live server data with graceful fallback to mock data during initial load.
- **Setup Documentation**: Added complete step-by-step setup guide in `docs/DATABASE_SYNC_SETUP.md`.

## [0.2.0] - 2026-11-06
### Security & Visual Alignment
- **Mandatory Admin Login (`/login`)**: Removed auto-authenticated demo sessions and one-click demo bypass buttons. Visiting `/` or any protected route without a verified session now strictly redirects to `/login`.
- **Credential Validation & Brute-Force Protection**: Added Supabase Auth + Atelier Admin credential verification (`VITE_ADMIN_EMAIL` / `VITE_ADMIN_PASSWORD`), 12-hour session expiry, show/hide password toggle, and 60-second lockout after 5 failed attempts.
- **Storefront Design Sync**: Synced `Cormorant Garamond` + `Plus Jakarta Sans` fonts and Warm Bronze / Champagne / Editorial Charcoal design tokens with `Elinboendbridal`.

## [0.1.0] - 2026-11-06
### Added
- **Streamlined Admin Layout**: Collapsible desktop sidebar, mobile bottom navigation bar, bilingual EN/ID switcher (default English), and session/demo authentication.
- **Dashboard (`/`)**:
  - High-signal summary cards: Total Gowns & Dresses, Rental Catalog Value (3-Day), Custom Made Catalog Value, and Published Journal Articles.
  - Website Visitor & WhatsApp Concierge (`+62 878-8011-1169`) Conversion Analytics widget with top-converting bridal gowns.
  - Privacy toggle (`Hide Amounts` / `Show Amounts`) to mask IDR figures in public spaces.
  - Quick Action shortcuts to add a new gown/dress or write a new bridal journal article.
- **Products & Pricing Catalog (`/products`)**:
  - Adapted from the Kembang Seladang admin template exclusively for **Elinboend Bridal — Exclusive Wedding Gowns & Party Dresses** (with Flash Sale, flower freshness lots, stem grade HPP, and floral supply chain stripped out per the 5-Step Algorithm).
  - Grid & Table view modes, live search, and expandable filters by **Product Type** (`Wedding Gown`, `Party Dress`), **Silhouette** (`Ballgown`, `A-Line`, `Mermaid`, `Sheath / Column`, `Modern Kebaya`), **Occasion** (`Holy Matrimony`, `Wedding Reception`, `Evening Gala`, `Bridesmaid`, `Engagement / Sangjit`), and **Live Status**.
  - Inline Add / Edit Gown Form with Auto SKU generator (`EB-001`), Auto Title generator, 3-Day Rental Price & Original Strikethrough Price, Custom Purchase Price & Original Strikethrough Price, Refundable Security Deposit, Size Availability pills (`XS`, `S`, `M`, `L`, `XL`, `Custom`), Color swatch & Fabric specs, Google Merchant Local Inventory settings (`EB_ATELIER`, `pickup_sla`, `in_stock`), and Drag & Drop Media Upload + Gallery Library modal.
  - Full-screen / modal Product Detail Preview with Rental vs. Purchase breakdown and direct Edit trigger.
- **Articles & Bridal Journal CMS (`/articles`)**:
  - Inline 3-tab Article & SEO Editor: **Content & Media**, **SEO & SERP Auditor (0–100 score)**, and **Gown Cross-Sell Selector**.
  - Substack-style rich markdown editor with live preview and instant WhatsApp Concierge CTA button generator (`+62 878-8011-1169`).

