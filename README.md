# Vintuna Store

Vintuna is a React storefront backed by an Express API. Product records are stored in MongoDB Atlas and uploaded photos are stored in Cloudinary, so they are available to all visitors instead of only the browser that uploaded them.

## Run locally

1. Install Node.js 20 or newer.
2. In this folder, install dependencies and create your local environment file:

   ```powershell
   npm install
   Copy-Item .env.example .env
   ```

3. Create a MongoDB Atlas database and a Cloudinary account. Fill in the values in `.env`:

   - `MONGODB_URI`: Atlas connection string for the database.
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Cloudinary API credentials.
   - `ADMIN_PASSWORD`: a long, unique password for the Add product form.
   - `JWT_SECRET`: a randomly generated secret. For example:

     ```powershell
     node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
     ```

4. Start the app and create a production build:

   ```powershell
   npm run dev
   npm run build
   ```

   Open the local URL printed by the dev command. The first successful product request initializes the sample products in MongoDB.

## Deploy to Vercel

1. Push this project to GitHub and import that repository in Vercel. Vercel detects Vite; use `npm run build` as the build command and `dist` as the output directory. The Vercel rewrites route API requests to Express and send SPA paths such as `/admin` to React.
2. In **Project Settings → Environment Variables**, add `MONGODB_URI`, all three Cloudinary values, `ADMIN_PASSWORD`, and `JWT_SECRET`. Add them for Production and Preview if needed. Never commit `.env` or paste secrets into chat.
3. In MongoDB Atlas, create a database user with access only to this database and allow connections from Vercel. Atlas network access may require `0.0.0.0/0` for Vercel deployments without static egress IPs; use a strong database password and restrict the database user's permissions.
4. Redeploy after setting the environment variables.
5. On the live storefront, choose **Admin panel**, enter `ADMIN_PASSWORD`, then add products. Only administrators can create products; public visitors can browse and send orders by WhatsApp.

The admin screen is also available directly at `/admin`. Sign in with `ADMIN_PASSWORD` to upload photos and see the current product catalog.

API endpoints are served from `/api`: `GET /api/products`, `POST /api/products` (admin only), `POST /api/auth/login`, and `GET /api/health`.

The cart remains in each shopper's browser. Previously uploaded products stored only in the old browser's IndexedDB do not automatically migrate; add those products again after the live database is configured.
