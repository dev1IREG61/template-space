# Website Template Platform

A React + TypeScript + Tailwind CSS platform for selecting website templates, automatic Wagtail CMS provisioning, and Vercel deployment.

## Features

- 🎨 Template Gallery (MS Word-style template selection)
- 👁️ Live Template Preview
- 🔐 User Authentication
- 🚀 Automatic Vercel Deployment
- 📝 Wagtail CMS Integration
- 🌐 Custom Domain Setup

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Start development server:
```bash
npm run dev
```

## Project Structure

```
src/
├── components/       # Reusable UI components
├── pages/           # Page components
├── services/        # API services
├── types/           # TypeScript types
├── data/            # Static data (templates)
└── App.tsx          # Main app with routing
```

## User Flow

1. **Template Gallery** - Browse and preview templates
2. **Authentication** - Enter email to create account
3. **Deployment** - Automatic Wagtail + Vercel setup
4. **Domain Setup** - Optional custom domain configuration

## Backend API Requirements

The frontend expects these API endpoints:

- `POST /api/users` - Create user and Wagtail instance
- `POST /api/deploy` - Deploy to Vercel
- `GET /api/deploy/:userId` - Check deployment status
- `POST /api/domain` - Setup custom domain

## Templates

Templates are defined in `src/data/templates.ts`. Each template includes:
- Unique ID
- Name and description
- Thumbnail image
- Demo URL
- Category

## Build

```bash
npm run build
```

## Tech Stack

- React 19
- TypeScript
- Tailwind CSS
- React Router
- Axios
- Lucide Icons
- Vite
