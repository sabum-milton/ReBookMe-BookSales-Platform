# ReBookMe

ReBookMe is a discovery and trust layer for academic materials. Students can browse affordable textbooks, academic books, pamphlets, notes, lab manuals, and question papers listed by other students, then contact the seller directly on WhatsApp to arrange the exchange. Every listing is reviewed by a moderator before it appears publicly.

ReBookMe is a product of **SiteSphere**, an AI-focused company building digital products and services for growing businesses.

---

## Table of Contents

- [Features](#features)
- [How It Works](#how-it-works)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Data Model](#data-model)
- [Security Model](#security-model)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Database Migrations](#database-migrations)
- [Deployment](#deployment)
- [Business Rules](#business-rules)
- [Roadmap](#roadmap)
- [License](#license)

---

## Features

### For Students Browsing Materials

- **Marketplace** with search and sorting (newest first and other sort options) across all approved listings.
- **Listing detail view** showing title, author, edition, subject, academic level, grade, material type, condition, delivery option, price, and photo.
- **One-tap WhatsApp contact** that opens a chat with the seller pre-filled with a message referencing the specific item.
- **Home page** with a hero search that sends visitors straight into the marketplace.
- **Responsive navigation** with a desktop menu and a mobile drawer.

### For Sellers

- **Seller registration** collecting name, contact details, date of birth, previous and current school, and general location. Registration runs through a secure server-side function.
- **Pricing and commission page** explaining the fee structure before a seller commits.
- **Consent step** that must be accepted before registration.
- **Multi-item listing request form** where one seller can submit several materials at once, each with its own details and optional photo.
- **Photo uploads** for book covers and material images (JPEG, PNG, WebP, or GIF, up to 5 MB each).
- **WhatsApp-assisted onboarding**: the "Sell Materials" button opens a WhatsApp conversation with a pre-formatted registration template for sellers who prefer messaging.

### For Moderators (Administrators)

- **Secure sign-in** with email and password. Only accounts flagged as moderators can access the dashboard.
- **Review queue** with tabs for pending, approved, and rejected listings.
- **Listing review panel** to inspect each submission, correct details (such as academic level), approve it, or reject it with a reason.
- **Sold tracking** to mark listings as sold or available again.
- **Seller contact visibility** for moderators, without exposing private fields such as date of birth or email to the public.

---

## How It Works

1. **Seller registers** through the registration form or WhatsApp onboarding.
2. **Seller submits one or more listings** with photos and pricing.
3. **Listing enters a pending state** and is hidden from the public marketplace.
4. **A moderator reviews** the listing, edits details if needed, and approves or rejects it with a reason.
5. **Approved listings appear** in the marketplace for all visitors.
6. **Buyers contact the seller** on WhatsApp to arrange pickup or delivery. ReBookMe does not process payments.
7. **Moderators mark items as sold** once the exchange is complete, which removes them from the available stock.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| UI framework | React 18 with TypeScript |
| Build tool | Vite 5 |
| Styling | Tailwind CSS 3 with PostCSS and Autoprefixer |
| Icons | Lucide React |
| Backend and database | Supabase (PostgreSQL, Auth, Storage, Row Level Security, RPC functions) |
| Client SDK | `@supabase/supabase-js` 2 |
| Linting | ESLint 9 with TypeScript ESLint and React Hooks plugins |

The app is a single-page application. There is no separate application server: the browser talks directly to Supabase, and access is enforced by database policies and privileged functions.

---

## Project Structure

```
.
├── public/                     Static assets (logos, favicons, social preview image)
├── src/
│   ├── main.tsx                Application entry point
│   ├── App.tsx                 Top-level layout, navigation, footer, and view routing
│   ├── index.css               Global styles and Tailwind layers
│   ├── components/
│   │   ├── HomePage.tsx        Landing page with hero search
│   │   ├── Marketplace.tsx     Public browsing, search, and sorting
│   │   ├── ListingCard.tsx     Summary card for a listing
│   │   ├── MaterialDetail.tsx  Full listing view with WhatsApp contact
│   │   ├── PricingInfo.tsx     Seller pricing and commission explanation
│   │   ├── ConsentStep.tsx     Terms acceptance before registration
│   │   ├── SellerRegistration.tsx  Seller sign-up form
│   │   ├── ListingRequestForm.tsx  Multi-item listing submission
│   │   ├── MobileNav.tsx       Mobile navigation drawer
│   │   ├── BrandLogo.tsx       Logo component
│   │   ├── SiteSphereCredit.tsx    SiteSphere attribution block
│   │   └── admin/
│   │       ├── AdminGate.tsx        Moderator sign-in and access check
│   │       ├── AdminDashboard.tsx   Review queue and tabs
│   │       └── ListingReviewPanel.tsx  Per-listing review and edit panel
│   └── lib/
│       ├── supabase.ts         Supabase client setup
│       ├── types.ts            Database types (tables and functions)
│       ├── constants.ts        Subjects, grades, material types, conditions, fees, brand info
│       ├── admin.ts            Moderator actions (approve, reject, sold, edit)
│       ├── storage.ts          Book image upload and public URL helpers
│       ├── whatsapp.ts         WhatsApp link builders and message templates
│       └── errors.ts           Error message helpers
└── supabase/
    └── migrations/             Ordered SQL migrations defining schema, policies, and functions
```

---

## Data Model

### `sellers`

Stores one row per registered seller.

| Column | Purpose |
| --- | --- |
| `id` | Unique identifier |
| `name`, `email`, `phone`, `whatsapp` | Contact details (email and date of birth are private) |
| `date_of_birth` | Required for registration, never shown publicly |
| `previous_school`, `current_school`, `location` | Optional context shown to buyers |
| `is_verified` | Trust flag controlled by moderators, not by sellers |
| `created_at`, `updated_at` | Audit timestamps |

### `books`

Stores one row per listed material. Despite the name, it covers all material types.

| Column | Purpose |
| --- | --- |
| `seller_id` | Owner of the listing (foreign key to `sellers`) |
| `title`, `author`, `edition` | Identification |
| `subject`, `level`, `grade` | Academic level (`ordinary` or `advanced`) and class |
| `material_type`, `condition` | Type and physical condition |
| `price`, `commission`, `final_price` | Asking price, platform commission, and seller payout |
| `delivery_option` | Pickup, Delivery, or Both |
| `image_url`, `additional_info` | Photo and free-text notes |
| `status` | `available`, `pending`, or `sold` |
| `listing_status` | `pending`, `approved`, or `rejected` (controls public visibility) |
| `rejection_reason`, `reviewed_at` | Moderator feedback and review timestamp |

### Storage

- **`book-images`** bucket holds listing photos. Only sellers can upload, and the images are publicly readable so they can appear in the marketplace.

### Database Functions

- **`register_seller`**: creates a seller record through a controlled path, so sellers cannot set protected fields such as verification status.
- **`is_moderator`**: returns whether the signed-in user holds moderator rights. Used to gate the admin dashboard and to enforce moderator-only policies.

---

## Security Model

ReBookMe is designed so that the browser never has more power than it needs.

- **Row Level Security** is enabled on every table. Public visitors can read only approved listings and public seller fields.
- **Column-level grants** restrict what sellers can write. Fields such as verification status and moderation outcomes cannot be changed by sellers.
- **Moderator-only actions** (approving, rejecting, editing, and marking sold on listings) are gated by the `is_moderator` check in both the policies and the admin interface.
- **Private seller data** such as email and date of birth is excluded from public queries and from moderator views.
- **Privileged writes** go through `register_seller` rather than direct table inserts.
- **Upload restrictions**: only authenticated sellers may upload book images, with type and size checks on the client.
- **Price bounds** are enforced in the database to prevent unrealistic listings.
- **Revoked unused privileges**: write permissions not needed by the app were removed in migrations.

Keep the Supabase anon key public-facing only; never place a service role key in the frontend.

---

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm
- A Supabase project with the migrations in `supabase/migrations/` applied

### Installation

```bash
npm install
```

### Configuration

Create a `.env` file in the project root with the variables listed in [Environment Variables](#environment-variables).

### Run Locally

```bash
npm run dev
```

The app will be available at the local address Vite prints in the terminal.

---

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Yes | URL of your Supabase project |
| `VITE_SUPABASE_ANON_KEY` | Yes | Public anon key for your Supabase project |

Variables prefixed with `VITE_` are embedded in the client bundle. Only use the public anon key here.

---

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and produce a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint across the project |
| `npm run typecheck` | Run TypeScript checks without emitting files |

---

## Database Migrations

Migrations live in `supabase/migrations/` and are applied in filename order (the timestamp prefix sets the order). They cover, in sequence:

1. Initial schema for sellers and books
2. Seller location and school fields
3. Discovery layer extensions on listings
4. Protected listing review workflow
5. Book approval, catalogue, and moderator administration
6. Hardened moderator helper function
7. Seller image uploads and their later restriction to sellers
8. Restricted public seller read access
9. Protection against self-assigned seller verification
10. Revoked unused write privileges
11. Canonical, unique seller email
12. Upper bound on book prices
13. Secure seller registration function
14. Column-level insert grants on sellers

Do not edit an applied migration. Add a new migration file for every schema change.

---

## Deployment

The app builds to static files in `dist/`, so it can be hosted on any static host (Netlify, Vercel, Cloudflare Pages, or similar).

1. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your host's environment settings.
2. Run `npm run build`.
3. Deploy the `dist/` folder. A `_redirects` file is included so client-side routes resolve correctly on Netlify-style hosts.

Make sure the Supabase project's allowed URLs include your production domain.

---

## Business Rules

- **Commission**: 10% of the sale price is deducted from each item. The seller receives the final price.
- **Currency**: prices are in FCFA.
- **Academic levels**: Ordinary Level (Form 1 to Form 5) and Advanced Level (Lower Sixth, Upper Sixth, and Years 1 to 3+).
- **Material types**: Textbook, Academic Book, Pamphlet, Notes, Lab Manual, Question Paper, and Other.
- **Conditions**: Like New, Good, Fair, and Poor.
- **Payments**: handled between buyer and seller. ReBookMe facilitates discovery and contact only.
- **Contact channel**: WhatsApp.

Subjects, grades, fees, and the platform owner's contact number are defined in `src/lib/constants.ts`.

---

## Roadmap

Possible next steps for the platform:

- Built-in buyer and seller messaging instead of WhatsApp hand-off
- Seller dashboard to track listings, status, and sales
- Saved searches and wishlist alerts
- Automated listing quality checks to speed up moderation
- Payment integration for completing transactions on-platform

---

## About SiteSphere

SiteSphere builds AI-powered products and digital solutions for growing businesses. ReBookMe is one of several ventures under the SiteSphere umbrella, alongside graphics, advertising, and content services for client businesses.

---

## License

All rights reserved. Contact the SiteSphere team for licensing or usage inquiries.
