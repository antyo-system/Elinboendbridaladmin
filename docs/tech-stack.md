# Tech Stack & Architecture — Elinboend Bridal Admin

## Frontend Stack
- **Framework**: React 19 + TypeScript (Strict Mode)
- **Build Tool**: Vite 6 (`@vitejs/plugin-react-swc`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Routing**: React Router DOM v7
- **State Management**:
  - `@tanstack/react-query` v5 for asynchronous data fetching, caching, and mutations
  - `zustand` v5 (with `persist` middleware) for `useAuthStore`, `useLanguageStore`, and `usePrivacyStore`
- **Icons & Feedback**: `@phosphor-icons/react`, `lucide-react`, `sonner`

## Backend & Persistence Strategy
- **Primary BaaS**: Supabase (`@supabase/supabase-js`) is the source of truth for the `products` and `articles` tables defined in `supabase/schema.sql`.
- **Admin Writes**: Supabase Auth users create, edit, publish, and delete records through Supabase APIs. Once `admin_emails` contains an address, writes are limited to matching emails; keep public signups disabled while bootstrapping the allowlist.
- **Storefront Reads**: The public app reads live products and published articles from the same project and subscribes to Supabase Realtime changes.
- **Rental-Only Product Catalog**: Purchase availability is disabled by migration; legacy database columns remain to preserve historical data during storefront compatibility updates.
- **Media Storage**: Product photos, one short product video, and article covers are public files in the shared `media` bucket; uploads require an allowlisted admin session.
- **Product Specifications**: Silhouette and Occasion accept custom text or blank values, with independent storefront visibility flags. Apply `20261224_add_product_spec_visibility.sql` to existing Supabase projects; both flags default to visible.
- **Article Rendering**: Markdown is rendered into React elements in admin previews and the storefront; unsafe link and image protocols are rejected without injecting HTML.
- **Article Authoring**: A contenteditable visual editor serializes formatted content to the existing Markdown format; pasted HTML is reduced to supported, safe elements.
- **Configuration**: Both Vite apps need the same `VITE_SUPABASE_URL` and public / anon key. The database password and service-role secret must never be exposed to the browser.
- **No Admin Local Fallback**: Admin login and database operations require Supabase to be configured and reachable. See `docs/DATABASE_SYNC_SETUP.md` for setup and verification.

