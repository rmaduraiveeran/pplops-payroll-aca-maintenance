# 🚀 Start the ACA Maintenance Application

## Quick Start - Run the Application

### Option 1: Using PowerShell Scripts (Recommended)

Open **TWO** PowerShell windows:

**Window 1 - Backend:**
```powershell
.\start-backend.ps1
```

**Window 2 - Frontend:**
```powershell
.\start-frontend.ps1
```

### Option 2: Manual Start

**Window 1 - Backend:**
```powershell
cd backend
node dist/server.js
```

**Window 2 - Frontend:**
```powershell
cd frontend
npm run dev
```

### Option 3: Using npm scripts from root

**Window 1 - Backend:**
```powershell
npm run dev:backend
```

**Window 2 - Frontend:**
```powershell
npm run dev:frontend
```

## ✅ Verify the Application is Running

1. **Backend**: You should see:
   ```
   ⚡️[server]: Server is running at http://localhost:5000
   ```

2. **Frontend**: You should see:
   ```
   VITE v5.x.x  ready in xxx ms

   ➜  Local:   http://localhost:5173/
   ➜  Network: use --host to expose
   ```

3. **Open your browser** to: http://localhost:5173

## 🔧 Before Running

Make sure you've configured the database connection in `backend/.env`:

```env
PORT=5000
DB_SERVER=your_sql_server_name
DB_DATABASE=Ashley
DB_USER=your_username
DB_PASSWORD=your_password
DB_ENCRYPT=true
DB_TRUST_SERVER_CERTIFICATE=true
```

## ⚠️ Troubleshooting

### Backend won't start
- Make sure port 5000 is not in use
- Check database credentials in `backend/.env`
- Verify SQL Server is running and accessible
- Try rebuilding: `cd backend && npm run build`

### Frontend won't start
- Make sure port 5173 is not in use
- Verify backend is running first
- Check `frontend/.env` has correct API URL

### Can't connect to database
- Test SQL Server connection using SQL Server Management Studio
- Verify firewall allows connections
- Check SQL Server authentication mode (mixed mode required)

## 📚 More Information

- **Quick Start Guide**: See [QUICKSTART.md](QUICKSTART.md)
- **Full Setup Guide**: See [SETUP.md](SETUP.md)
- **Features**: See [FEATURES.md](FEATURES.md)
- **Deployment**: See [DEPLOYMENT.md](DEPLOYMENT.md)

## 🎉 You're Ready!

Once both servers are running, open http://localhost:5173 in your browser and enjoy your new modern ACA Maintenance application!

