# Elinboend Bridal — Admin Panel (`elinboendbridaladmin`)

A streamlined, luxury back-office Content & Catalog Management System for **Elinboend Bridal — Exclusive Wedding Gowns & Party Dresses** (`+62 878-8011-1169`).

Modeled after the clean card/grid/modal admin UX of `kembangseladang`, and stripped of all flower-shop & Flash Sale complexity in strict accordance with the **5-Step Algorithm** (`AGENTS.md`).

---

## Core Modules (Strictly 3)

1. **Dashboard (`/`)**
   - **Catalog KPIs**: Gowns & Party Dresses, 3-Day Rental pricing, and Published Editorial Articles.
   - **Rental Pricing Overview**: Average rental price and rental availability across the collection.
   - **Website & WhatsApp Concierge Analytics**: Daily/Weekly/Monthly storefront traffic and direct WhatsApp fitting inquiries (`+62 878-8011-1169`).
   - **Collection Breakdown**: Visual distribution by **Silhouette** (`Ballgown`, `A-Line`, `Mermaid`, `Sheath / Column`, `Modern Kebaya`) and **Occasion** (`Holy Matrimony`, `Wedding Reception`, `Evening Gala`, `Bridesmaid`, `Engagement / Sangjit`).

2. **Products — Gown & Dress Catalog (`/products`)**
   - **Grid & Table Views** with search, category filter (`Wedding Gown` / `Party Dress`), silhouette filter, occasion filter, and live/hidden status filter.
   - **Bridal Couture Attributes**:
     - Auto-generated SKU (`EB-WG-01`, `EB-PD-01`) & SEO-ready Gown Name builder
     - Silhouette, Occasion, Color Swatch (`color_name` + `color_hex`), Editorial Badge (`New Arrival`, `Best Seller`, `Couture`, `Limited`)
     - Interactive Size Availability toggles (`XS`, `S`, `M`, `L`, `XL`, `Custom`)
   - **Bridal Rental Pricing**:
     - **3-Day Couture Rental Fee** + Original Rental Price (strikethrough discount) + **Refundable Security Deposit**
   - **Google Merchant & Local Boutique Inventory**:
     - `store_code` (`ELINBOEND_ATELIER`), `pickup_sla` (`by_appointment`, `ready_for_fitting`, `made_to_order`), `availability` (`in_stock`, `limited_availability`, `preorder`)
   - **Product Media Gallery**: Up to 8 photos with cover selection, reordering, replacement, and library reuse; one MP4/WebM video up to 20 MB and 30 seconds.

3. **Articles & Blog — Bridal Journal & SEO (`/articles`)**
   - Editorial management for `Bridal Guide`, ` Gown Care`, `Real Weddings`, `Evening Styling`, and `Silhouette Guide`.
   - Split-view **Rich Article Editor** with quick luxury formatting tags and **Real-Time SEO Score Validator** (Title length, Focus Keyword, Meta Description, Word Count, Headings, Image Alt Text, Internal Links).

---

## Quick Start

```powershell
# 1. Install dependencies
npm install

# 2. Run development server (http://localhost:5174)
npm run dev

# 3. Run unit tests
npm test

# 4. Build for production
npm run build
```

## Supabase Connection

The admin panel requires Supabase for login and for saving products and articles. Copy `.env.example` to `.env`, fill in the Project URL and public / anon key, then run the shared database schema in Supabase. Use the same Supabase project and public credentials in the storefront so published updates appear there automatically.

Follow the complete [Supabase database setup guide](docs/DATABASE_SYNC_SETUP.md) before using the admin panel.
