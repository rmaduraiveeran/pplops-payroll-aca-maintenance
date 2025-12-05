# ACA Maintenance Application - Setup Guide

## Quick Start

### 1. Install Dependencies

**Option A: Install all at once (from root directory)**
```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

**Option B: Install separately**
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment Variables

**Backend Configuration**
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your database credentials:
```env
PORT=5000
DB_SERVER=your_sql_server_name
DB_DATABASE=Ashley
DB_USER=your_database_username
DB_PASSWORD=your_database_password
DB_ENCRYPT=true
DB_TRUST_SERVER_CERTIFICATE=true
```

**Frontend Configuration**
```bash
cd frontend
cp .env.example .env
```

The default frontend configuration should work:
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Start Development Servers

**Option A: Start both servers at once (from root directory)**
```bash
npm run dev
```

**Option B: Start separately (requires two terminal windows)**

Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

### 4. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## Database Setup

The application requires the following SQL Server stored procedures to be present in the Ashley database:

1. `usp_ACAEquifaxHrGetStartEndDates` - Returns current pay period
2. `usp_ACAEquifaxHrGetMassUpdateCompanies` - Returns list of companies
3. `usp_ACAEquifaxHrHasUnmaintenancedRecords` - Checks for unmaintained records
4. `usp_ACAEquifaxHrMaintenanceGetRecords_V3` - Returns maintenance records with pagination
5. `usp_ACAEquifaxHrUpdateMaintenanceRecords` - Updates maintenance records
6. `usp_ACAEquifaxHrGetMassUpdateData` - Returns mass update data

These stored procedures should already exist in your Ashley database from the legacy application.

## Troubleshooting

### Backend won't start
- Verify database connection settings in `backend/.env`
- Ensure SQL Server is accessible from your machine
- Check that all required stored procedures exist
- Verify Node.js version (18+ required)

### Frontend won't start
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check that backend is running on port 5000
- Verify VITE_API_URL in `frontend/.env`

### API calls failing
- Check browser console for CORS errors
- Verify backend is running and accessible
- Check network tab in browser dev tools
- Verify database credentials are correct

### Database connection errors
- Ensure SQL Server allows remote connections
- Check firewall settings
- Verify SQL Server authentication mode (mixed mode required for SQL auth)
- Test connection using SQL Server Management Studio

## Production Build

### Build Backend
```bash
cd backend
npm run build
```

The compiled JavaScript will be in `backend/dist/`

### Build Frontend
```bash
cd frontend
npm run build
```

The production build will be in `frontend/dist/`

### Run Production Build

**Backend:**
```bash
cd backend
npm start
```

**Frontend:**
Serve the `frontend/dist` folder using a web server like nginx, IIS, or a Node.js static server.

## Development Tips

### Hot Reload
Both frontend and backend support hot reload during development:
- Frontend: Vite automatically reloads on file changes
- Backend: tsx watch mode restarts server on file changes

### Code Structure
- Keep components small and focused
- Use TypeScript types for all API calls
- Follow existing naming conventions
- Add error handling for all async operations

### Debugging
- Backend: Use console.log or attach debugger to Node.js process
- Frontend: Use React DevTools browser extension
- API: Test endpoints using Postman or curl

## Additional Resources

- [React Documentation](https://react.dev)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)
- [TailwindCSS Documentation](https://tailwindcss.com/docs)
- [Express.js Documentation](https://expressjs.com)
- [Vite Documentation](https://vitejs.dev)

## Support

For issues or questions, contact the development team.

