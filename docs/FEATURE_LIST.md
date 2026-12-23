# Feature List — Elinboend Bridal Admin (`v0.8.0`)

## 1. Core Admin Shell & Navigation (`AdminLayout.tsx`)
- Collapsible sidebar with hover-expand (`72px` collapsed / `256px` expanded).
- Strictly focused 3-item main navigation per the 5-Step Algorithm:
  1. **Dashboard** (`/`)
  2. **Products** (`/products`)
  3. **Articles & Blog** (`/articles`)
- Built-in **EN / ID Language Switcher** (defaults to English UI per global rules).
- Responsive Mobile Bottom Navigation Bar + slide-over drawer.

## 2. Executive Bridal Dashboard (`Dashboard.tsx`)
- **4 KPI Summary Cards**:
  - Total Gowns & Dresses (`Wedding Gowns` vs `Party Dresses` breakdown)
  - Avg. 3-Day Rental Price & Active Rental Inventory
  - Avg. 3-Day Rental Price & Active Rental Inventory
  - Published Bridal Journal Articles & Organic Views
- **Nominal Privacy Masking (`usePrivacyStore`)**: One-click `Hide Amounts` / `Show Amounts` (`Rp •••••••`).
- **Website Visitor & WhatsApp Concierge Analytics**: Real-time visitor count, WhatsApp fitting/order clicks (`+62 878-8011-1169`), conversion rate, and top-converting gowns.
- **Collection Breakdown & Quick Actions**: Visual distribution by Silhouette & Occasion + 1-click shortcuts to add a gown or publish an article.

## 3. Gown & Dress Catalog Management (`Products.tsx`)
- **Zero Flower/Flash-Sale Bloat**: No Flash Sale banner/timers, no flower freshness lots, no stem lengths, no floral recipe HPP tables.
- **Dual View Modes**: 4-column editorial card **Grid View** and dense **Table View**.
- **Bridal-Specific Attributes**:
  - SKU Code (`EB-001`) with 1-click Auto-generator
  - Product Type (`wedding_gown` | `party_dress`)
  - Silhouette (`Ballgown`, `A-Line`, `Mermaid`, `Sheath / Column`, `Modern Kebaya`)
  - Occasion (`Holy Matrimony`, `Wedding Reception`, `Evening Gala`, `Bridesmaid`, `Engagement / Sangjit`)
  - **Optional Custom Specifications**: Silhouette and Occasion can be left blank, selected from suggestions, or entered as custom text; each has an independent storefront visibility toggle.
  - Color Name & Color Hex Swatch
  - **3-Day Rental Pricing**: Rental Price, Original Price (strikethrough discount preview), Refundable Security Deposit, and `Rental Available` toggle
  - **Sizes Available**: Interactive multi-select pills (`XS`, `S`, `M`, `L`, `XL`, `Custom`)
  - **Google Merchant & Local Inventory**: `store_code` (`EB_ATELIER`), `pickup_sla`, `in_stock`
  - **Media Gallery**: Up to 8 photos per product; set cover, reorder, replace, remove, and reuse photos from the library.
  - **Product Video**: One MP4/WebM upload per product (20 MB and 30-second limits) with preview.

## 4. Bridal Journal & SEO CMS (`Articles.tsx`)
- **Metrics Summary Bar**: Total Articles, Published, Drafts, Total Organic Views.
- **Inline 3-Tab Editor**:
  - **Tab 1 — Content & Media**: Title, auto-slug (`/articles/slug`), Bridal Category (`Silhouette Guide`, `Bridal Budget`, `Fitting & Care`, `Evening & Gala Styling`, `Kebaya & Heritage`, `Real Brides`), Author, Excerpt, Cover Image + SEO Alt Text, direct visual rich-text editor, WhatsApp Concierge CTA generator, and Tags.
  - **Visual Editing**: Authors format the live article canvas directly; Markdown remains an internal storage format and is not shown while writing.
  - **Article Presentation**: Format headings, paragraphs, emphasis, links, lists, quotes, dividers, and images in the visual editor and article preview.
  - **Tab 2 — SEO & SERP Auditor**: Focus Keyword, Meta Title (`65` chars), Meta Description (`160` chars), Desktop/Mobile Google SERP Snippet Preview, and live `0–100` SEO Checklist.
  - **Tab 3 — Gown Cross-Sell**: Attach recommended wedding gowns & party dresses to any article.

## 5. Shared Supabase Database & Storefront Sync
- Admin creates, edits, publishes, and deletes products and articles in the shared Supabase database.
- Public storefront reads live products and published articles under Row Level Security policies.
- Supabase Realtime notifies the storefront to refresh product and article queries after published data changes.
- Gown and article cover images use the shared public `media` Storage bucket.
- Setup and verification steps are documented in `docs/DATABASE_SYNC_SETUP.md`.

