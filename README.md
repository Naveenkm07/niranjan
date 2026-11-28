# 🅿️ Parking Space Finder - Next.js Frontend

A fully interactive, end-to-end Next.js web application for finding, reserving, and managing parking spaces. Built as the frontend for the Societal Based Mini Project (Course Code: 24CSE57).

## ✨ Features

### 🔍 For Users (Drivers)
- **Interactive Search** - Search parking by location, vehicle type, date & time
- **Real-time Map View** - Leaflet-powered interactive maps with live availability markers
- **Smart Filters** - Filter by price, distance, availability, amenities (EV charging, covered, security)
- **ML-Powered Predictions** - AI-based availability forecasting for better planning
- **Seamless Booking** - 4-step booking flow with real-time price calculation
- **QR Code Confirmation** - Digital QR codes for parking entry
- **Booking Management** - View upcoming, past, and cancelled bookings
- **Profile & Vehicles** - Save vehicles, payment methods, preferences

### 🏢 For Parking Owners
- **Dashboard** - Overview stats (spaces, bookings, revenue)
- **Space Management** - Add, edit, activate/deactivate parking spaces
- **Map-based Location Picker** - Click to set exact coordinates
- **Booking Management** - View and manage all bookings
- **Analytics** - Revenue charts, vehicle type distribution, occupancy rates
- **Pricing Control** - Set hourly/daily/monthly rates

### 🎨 UI/UX Highlights
- **Modern Design** - Clean, professional interface with Inter font
- **Fully Responsive** - Works on mobile, tablet, desktop
- **Dark/Light Theme Ready** - CSS variables for easy theming
- **Accessible** - Semantic HTML, keyboard navigation, ARIA labels
- **Smooth Animations** - Hover effects, transitions, loading states
- **Toast Notifications** - Real-time feedback for user actions

## 🛠️ Tech Stack

| Component | Technology |
|-----------|------------|
| Framework | Next.js 16.4 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Maps | Leaflet + React-Leaflet |
| Charts | Recharts |
| State | Zustand (with persistence) |
| Icons | Lucide React |
| Notifications | React Hot Toast |

## 📦 Quick Start

### Prerequisites
- Node.js 18+
- npm / yarn / pnpm / bun

### Installation

```bash
# Clone the repository
git clone https://github.com/Naveenkm07/niranjan.git
cd parking-finder-next

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will open at **http://localhost:3000**

### 🔐 Demo Accounts & Passwords

Since this is a frontend-only demo with mock authentication, **any password works** for the demo accounts. Just click the quick access buttons on the login page, or use these credentials:

| Role | Email | Password | Access |
|------|-------|----------|--------|
| **User (Driver)** | `user@demo.com` | Any (e.g., `demo123`) | Search, book, manage bookings |
| **Owner** | `owner@demo.com` | Any (e.g., `demo123`) | Dashboard, manage spaces, analytics |

**Quick Access:** On the login page (`/login`), click:
- **"Login as User"** - Instantly logs in as demo user
- **"Login as Owner"** - Instantly logs in as demo owner

**New Signup:** You can also create your own account at `/signup` - any password ≥8 characters works.

## 🚀 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## 📁 Project Structure

```
parking-finder-next/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── page.tsx           # Home page
│   │   ├── search/            # Search page
│   │   ├── parking/[id]/      # Parking detail page
│   │   ├── booking/[id]/      # Booking confirmation
│   │   ├── bookings/          # My bookings
│   │   ├── owner/             # Owner dashboard
│   │   ├── profile/           # User profile
│   │   ├── login/             # Login page
│   │   └── signup/            # Signup page
│   ├── components/
│   │   ├── ui/                # Reusable UI components
│   │   ├── parking/           # Parking-specific components
│   │   ├── owner/             # Owner dashboard components
│   │   └── layout/            # Layout components
│   ├── lib/
│   │   ├── store.ts           # Zustand store
│   │   ├── mockData.ts        # Mock data
│   │   ├── mlPrediction.ts    # ML prediction logic
│   │   └── utils.ts           # Utility functions
│   └── types/                 # TypeScript types
├── public/                    # Static assets
├── package.json
├── tsconfig.json
├── next.config.ts
└── README.md
```

## 🔧 Key Implementation Details

### State Management
All state stored in Zustand store (`src/lib/store.ts`) with persistence:
- User authentication & profile
- Search parameters & filters
- Selected parking space
- Multi-step booking flow data
- Bookings (user & owner)
- Owner spaces & analytics

### Mock Data
- 15 parking spaces across Bangalore
- Realistic coordinates, pricing, amenities
- Vehicle types: Car, Bike, EV, Truck
- ML predictions simulated with time-based logic

### Map Integration
- Leaflet maps with custom markers
- Color-coded by availability (green/yellow/red)
- Popups with key info on marker click
- Locate me & fullscreen controls

### ML Prediction Display
- Simulated Random Forest predictions
- Time-of-day & weekday adjustments
- Confidence levels (High/Medium/Low)
- Alternative suggestions during peak hours

## 🔒 Security Notes

- This is a **frontend-only** demo
- No real authentication (mock login)
- No real payments (simulated)
- For production: Add JWT auth, HTTPS, input validation, rate limiting

## 📄 License

Academic project - Societal Based Mini Project (24CSE57) - **2026**
Department of Computer Science and Engineering

## 👥 Team

- **Omkar Prakash Banasode** (1NH24CS142)
- **Niranjana KM** (1NH24CS138)
- **Guide:** Ms. Hitaishi H K

## 🆘 Support

For issues or questions:
- Create an issue in the repository
- Check the test plan for expected behaviors
- Review Next.js docs: https://docs.nextjs.org

---

**Built with ❤️ using Next.js, Leaflet & Tailwind CSS**