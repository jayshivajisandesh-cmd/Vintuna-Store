# Vintuna Store

Vintuna is a React storefront backed by an Express API. Products are stored in `server/data/products.json`, and uploaded product photos are stored in Cloudinary. The cart remains in the shopper's browser.

## Run locally

1. Install Node.js 20 or newer.
2. In this folder, install dependencies and create your local environment file:

   ```powershell
   npm install
   Copy-Item .env.example .env
   ```

3. Copy `.env.example` to `.env` and configure the Cloudinary and admin values:

   ```dotenv
   PORT=3000
   ADMIN_PASSWORD=your-long-admin-password
   JWT_SECRET=your-long-random-secret
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   ```

4. Start the app and create a production build:

   ```powershell
   npm run dev
   npm run build
   ```

   Open the local URL printed by the dev command.

## Deploy to Vercel

1. Push this project to GitHub and import that repository in Vercel. Vercel detects Vite; use `npm run build` as the build command and `dist` as the output directory. Vercel rewrites API requests to Express and SPA paths to React.
2. Add `ADMIN_PASSWORD`, `JWT_SECRET`, and the three Cloudinary environment variables in Vercel.
3. Redeploy after pushing the changes.

Open `/admin` to add, edit, or delete products, or use **Homepage editor** to change the shop logo, hero artwork/text/background, section headings, colors, and footer details. Cloudinary product photos are delivered with automatic format and quality selection, and are smart-cropped to 500 × 500 pixels; logo and hero artwork are optimized without cropping. API endpoints are served from `/api`, including homepage settings and admin product/homepage editing.

The local JSON catalog and homepage settings persist while running locally. Vercel deployments have an ephemeral filesystem, so these JSON changes are not durable there unless the catalog/settings storage is moved to another service.
