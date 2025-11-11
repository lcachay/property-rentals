# Property Rental Frontend

A modern Next.js 14 frontend application for browsing and viewing property rentals.

## Features

- 🏠 Browse available properties
- 🔍 View detailed property information
- 📱 Responsive design with Tailwind CSS
- ⚡ Server-side rendering with Next.js App Router
- 🎨 Modern UI with property cards and detail pages
- 📸 Image galleries for properties
- ⭐ Reviews and ratings display

## Prerequisites

- Node.js 18+ and npm
- Django backend running at http://localhost:8000

## Installation

```bash
cd frontend
npm install
```

## Configuration

Create a `.env.local` file (or copy from `.env.example`):

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

## Running the Application

```bash
npm run dev
```

The application will be available at http://localhost:3000

## Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Home page (property list)
│   │   ├── globals.css         # Global styles
│   │   └── properties/
│   │       └── [id]/
│   │           └── page.tsx    # Property detail page
│   ├── components/
│   │   └── PropertyCard.tsx    # Property card component
│   ├── services/
│   │   └── api.ts              # API service layer
│   └── types/
│       └── property.ts         # TypeScript types
├── public/                      # Static assets
├── next.config.js              # Next.js configuration
├── tailwind.config.ts          # Tailwind CSS configuration
└── tsconfig.json               # TypeScript configuration
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## API Integration

The frontend connects to the Django REST API for:

- Fetching property listings
- Getting property details
- Loading amenities and reviews
- Searching and filtering properties

Make sure the Django backend is running before starting the frontend.
