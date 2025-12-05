# ACA Maintenance Application

A modern, colorful, and highly interactive web application for managing ACA (Affordable Care Act) maintenance records. Built with React, TypeScript, and a RESTful API architecture.

## 🎨 Features

- **Modern UI/UX**: Colorful gradient design with smooth animations and transitions
- **Two-Level Navigation**: 
  - Level 1: Company selection with cascading options
  - Level 2: Maintenance type (Need Maintenance, Validation Failures, Maintained, All Records)
- **Interactive Data Table**: 
  - Sortable columns
  - Inline editing
  - Pagination with customizable page sizes
  - Color-coded rows (terminated employees, unmaintained records)
- **API-Driven Architecture**: Scalable backend with RESTful endpoints
- **Real-time Updates**: Instant feedback on data changes
- **Responsive Design**: Works seamlessly on desktop and tablet devices

## 🏗️ Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS with custom color palette
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **State Management**: React Hooks

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: Microsoft SQL Server
- **ORM**: mssql package
- **API Style**: RESTful

## 📁 Project Structure

```
ACAMaintenance/
├── backend/                 # Backend API
│   ├── src/
│   │   ├── config/         # Database configuration
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── types/          # TypeScript types
│   │   └── server.ts       # Entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── services/       # API services
│   │   ├── types/          # TypeScript types
│   │   ├── App.tsx         # Main app component
│   │   └── main.tsx        # Entry point
│   ├── package.json
│   └── tailwind.config.js
└── OldApp/                 # Legacy application (archived)
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- SQL Server database with ACA tables
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ACAMaintenance
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   
   # Copy and configure environment variables
   cp .env.example .env
   # Edit .env with your database credentials
   
   # Start development server
   npm run dev
   ```

3. **Setup Frontend**
   ```bash
   cd frontend
   npm install
   
   # Copy and configure environment variables
   cp .env.example .env
   
   # Start development server
   npm run dev
   ```

4. **Access the Application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

## 🔧 Configuration

### Backend (.env)
```env
PORT=5000
DB_SERVER=your_server_name
DB_DATABASE=Ashley
DB_USER=your_username
DB_PASSWORD=your_password
DB_ENCRYPT=true
DB_TRUST_SERVER_CERTIFICATE=true
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 📊 Database Requirements

The application requires the following SQL Server stored procedures:
- `usp_ACAEquifaxHrGetStartEndDates`
- `usp_ACAEquifaxHrGetMassUpdateCompanies`
- `usp_ACAEquifaxHrHasUnmaintenancedRecords`
- `usp_ACAEquifaxHrMaintenanceGetRecords_V3`
- `usp_ACAEquifaxHrUpdateMaintenanceRecords`
- `usp_ACAEquifaxHrGetMassUpdateData`

## 🎯 API Endpoints

### Maintenance Endpoints
- `GET /api/maintenance/pay-period` - Get current pay period
- `GET /api/maintenance/companies` - Get list of companies
- `GET /api/maintenance/has-unmaintained/:periodEndDate` - Check for unmaintained records
- `GET /api/maintenance/records` - Get maintenance records (with filtering/pagination)
- `PUT /api/maintenance/records` - Update a maintenance record
- `GET /api/maintenance/mass-update/:companyCode/:employeeNumber` - Get mass update data
- `POST /api/maintenance/mass-update` - Save mass updates

## 🎨 Color Palette

- **Primary**: Blue gradient (#0ea5e9 to #0369a1)
- **Secondary**: Purple gradient (#d946ef to #a21caf)
- **Success**: Green (#22c55e)
- **Warning**: Amber (#f59e0b)
- **Danger**: Red (#ef4444)

## 📝 License

Copyright © Ashley Furniture Industries, Inc.

## 👥 Support

For issues or questions, please contact the development team.

