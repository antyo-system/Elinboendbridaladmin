# Master Project Checklist — Elinboend Bridal Admin

- [x] Initialize Git repository and connect remote `origin` (`https://github.com/antyo-system/Elinboendbridaladmin.git`)
- [x] Apply 5-Step Algorithm to strip out non-bridal modules and Flash Sale from `kembangseladang` template
- [x] Scaffold Vite + React 19 + TypeScript + Tailwind CSS v4 architecture
- [x] Build `AdminLayout` with collapsible sidebar (`Dashboard`, `Products`, `Articles & Blog`) and EN/ID switcher
- [x] Build `Dashboard` with bridal catalog KPIs, privacy toggle, WA Concierge analytics, and quick actions
- [x] Build `Products` with Grid/Table views, bridal filters, inline Add/Edit Gown form, and image library modal
- [x] Build `Articles` with inline Substack-style editor, live Google SERP preview, SEO score auditor, and gown cross-sell
- [x] Write and pass unit tests for `bridalPricing.ts` and `seoUtils.ts`
- [x] Add a shared Supabase schema with admin-only write policies and public storefront read policies
- [x] Enable Realtime publication for products and articles, and refresh storefront queries on changes
- [x] Document Supabase Auth, environment variables, Storage, Realtime, deployment, and end-to-end checks
- [x] Remove custom purchase and fabric controls from the admin product experience
- [x] Add migration to disable purchase availability without deleting historical price values
- [ ] Apply `supabase/migrations/20261224_disable_purchase_availability.sql` to the shared Supabase project
- [x] Add product photo ordering, cover selection, and one-video upload to the admin form
- [x] Render article Markdown consistently in the admin previews and storefront
- [x] Replace raw Markdown authoring with a visual formatted article editor
- [x] Make product Silhouette and Occasion optional, editable text with preset suggestions
- [x] Add separate storefront visibility controls for Silhouette and Occasion
- [ ] Apply `supabase/migrations/20261224_add_product_spec_visibility.sql` to the shared Supabase project
- [ ] Apply `supabase/migrations/20261224_add_product_video.sql` to the shared Supabase project
- [ ] Create/configure the Supabase project, add the admin email, and run `schema.sql` plus `seed.sql`
- [ ] Add the same Supabase Project URL and public key to both Vercel projects, redeploy, and verify a live admin edit

