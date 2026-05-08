# AEGIS: AI Disaster Prediction & Emergency Mapping

A professional, high-performance platform for real-time disaster monitoring and rescue coordination.

## Features
- **AI Risk Engine**: Simulated CNN/ANN analysis for Flood and Fire disasters.
- **Live Mapping**: Real-time geolocation and risk heatmaps using Leaflet.js.
- **Socket.IO Alerts**: Instant emergency notifications across the platform.
- **Elegant UI**: Premium dark-mode dashboard with glassmorphism and smooth animations.

## Tech Stack
- **Frontend**: React.js, Vite, Framer Motion, Leaflet, Chart.js, Lucide Icons.
- **Backend**: Node.js, Express, Socket.IO, MongoDB, Redis.

## Getting Started

### 1. Start the Backend
```bash
cd backend
npm install
npm run dev
```

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```

## AI Implementation Details
- **CNN**: Used for analyzing satellite imagery to detect topographical changes and heat signatures.
- **ANN**: Used for processing historical climate data and sensor feeds to predict risk probability.
