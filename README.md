# Shopify Announcement Banner App

## Overview
This Shopify app allows merchants to manage a global storefront announcement banner directly from the Shopify Admin.
The announcement text is stored with an audit history in the database, synced to Shopify using metafields, and rendered on the storefront using a Theme App Embed.

## Tech Stack
-Frontend (Admin): Remix (React Router v7) with Polaris Web Components
-Backend: Remix actions (Node.js runtime)
-Database: PostgreSQL with Prisma ORM
-Shopify APIs: Shopify Admin GraphQL API (Metafields)
-Storefront: Theme App Extension (App Embed Block)

## Justification for Tech Choices
Modern Shopify app development prefers the Remix-based app template, which integrates Prisma and internally runs prisma migrate deploy via the Shopify CLI. Since Prisma Migrate requires an SQL database, PostgreSQL was used instead of MongoDB to ensure full compatibility while still supporting audit history requirements.

## Feature Breakdown
### 1. Admin Dashboard (Shopify Admin)
  Built using Polaris Web Components (Polaris React is deprecated)

  Provides:
  Text input field for “Announcement Text”
  Save button with loading and disabled states
  Success feedback after submission

  Uses Remix useFetcher for form submission without page reload

### 2. Backend & Database

  When the merchant clicks Save:
  Audit History Stored in PostgreSQL
  Each submission creates a new record in the database
  Includes announcement text and timestamp
  Ensures a complete, append-only audit trail
  Shopify Metafield Sync
  The latest announcement is saved to a shop-level metafield
  Namespace: my_app
  Key: announcement

  This metafield acts as the source of truth for the storefront

### 3. Storefront Integration (Theme App Extension)
  Implemented using a Theme App Extension (App Embed Block)
  App Embed allows the banner to appear on all pages
  Reads the announcement text directly from the shop metafield using Liquid:
  {{ shop.metafields.my_app.announcement }}
  No direct database access from the storefront, following Shopify best practices

## Data Flow
  Shopify Admin (Remix + Polaris Web Components)
          ↓
  Remix Action (Backend)
          ↓
  PostgreSQL (Prisma – Audit History)
          ↓
  Shopify Admin API (Shop Metafield)
          ↓
  Theme App Embed (Liquid)
          ↓
  Storefront Banner

## Key Design Decisions
-Audit history stored in database, not overwritten
-Metafields used for storefront rendering, ensuring fast and secure access
-App Embed Block chosen instead of section to enable global visibility
-PostgreSQL + Prisma used for stability and Shopify CLI compatibility

## How to Run Locally
### Prerequisites
  Node.js (v18 or later recommended)
  npm or yarn
  A PostgreSQL database
  Shopify Partner account
  Shopify CLI installed

### 1. Clone the Repository
  git clone [<repository-url>](https://github.com/Umarahmed544/futureBlink.git)

### 2. Install Dependencies
  npm install

### 3. Configure Environment Variables
  Create a .env file in the root directory and add .env content (file attached in mail)
  Ensure the PostgreSQL database is running and accessible.

### 4. Run Prisma Migrations
  npx prisma migrate deploy
  (Optional, for local development)
  npx prisma studio

### 5. Start the Shopify App
  npm run shopify app dev
  This will:
  Start the Remix development server
  Tunnel the app using Cloudflare/ngrok
  Open the app install URL in your browser

6. Enable the Theme App Embed
  Go to Online Store → Themes → Customize
  Open App Embeds
  Enable the Announcement Banner App Embed
  Save the theme

### 7. Test the Flow
  Open the app from Shopify Admin
  Enter announcement text and click Save
  Verify:
    Success message appears in admin
    Metafield is updated
    Banner is visible on the storefront

### Done ✅
  The app should now be running locally with full Admin → Database → Shopify API → Storefront data flow.

## Conclusion
This implementation follows modern Shopify app development practices, ensures a clear separation of concerns between admin, backend, and storefront, and provides a scalable foundation for future enhancements such as scheduling, rollback, or banner enable/disable controls.