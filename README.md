# HajjiCare

A fresh Next.js App Router starter for the HajjiCare ecommerce project.

## Stack

- Next.js (App Router)
- React
- JavaScript (ES modules)
- Tailwind CSS v4
- Mongoose / MongoDB
- Lucide React
- ESLint
- Turbopack for local development

## Requirements

- Node.js 20.9 or newer
- npm
- A MongoDB database (local or MongoDB Atlas)

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your local environment file:

   ```bash
   cp .env.example .env.local
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env.local
   ```

3. Add your MongoDB connection string to `.env.local`:

   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/hajjicare
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open http://localhost:3000.

## MongoDB connection check

After adding a valid `MONGODB_URI`, open:

```text
http://localhost:3000/api/health
```

A successful response confirms that the app can connect to MongoDB.

## Available scripts

- `npm run dev` — start Next.js with Turbopack
- `npm run build` — create a production build
- `npm run start` — run the production server
- `npm run lint` — run ESLint

## Project structure

```text
hajjicare/
├── app/
│   ├── api/
│   │   └── health/
│   │       └── route.js
│   ├── globals.css
│   ├── layout.js
│   └── page.js
├── lib/
│   └── db.js
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── next.config.mjs
├── package.json
├── postcss.config.mjs
└── README.md
```

## Important

- Never commit `.env.local` or real database credentials.
- `.env.example` contains only a placeholder.
- The health endpoint attempts a real database connection; configure `MONGODB_URI` before using it.
