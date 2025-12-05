# 🚀 How to Run the ACA Maintenance Application

## ✅ Prerequisites Completed

- ✅ Backend dependencies installed
- ✅ Frontend dependencies installed  
- ✅ Backend compiled successfully (dist folder created)
- ✅ All code files created
- ✅ Configuration files ready

## 📝 Before You Start

### 1. Configure Database Connection

Edit `backend/.env` with your SQL Server credentials:

```env
PORT=5000
DB_SERVER=your_actual_sql_server_name
DB_DATABASE=Ashley
DB_USER=your_actual_username
DB_PASSWORD=your_actual_password
DB_ENCRYPT=true
DB_TRUST_SERVER_CERTIFICATE=true
```

**Important**: Replace the placeholder values with your actual SQL Server connection details.

## 🎯 Start the Application

### Step 1: Start the Backend Server

Open a **NEW PowerShell terminal** and run:

```powershell
cd backend
node dist/server.js
```

You should see:
```
⚡️[server]: Server is running at http://localhost:5000
```

**Keep this terminal window open!**

### Step 2: Start the Frontend Server

Open a **SECOND PowerShell terminal** and run:

```powershell
cd frontend
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

**Keep this terminal window open too!**

### Step 3: Open the Application

Open your web browser and navigate to:

```
http://localhost:5173
```

## 🎨 What You'll See

1. **Modern Navigation Bar** with gradient background (blue to purple)
2. **Company Dropdown** - Select a company
3. **Maintenance Type Dropdown** - Choose:
   - Need Maintenance
   - Validation Failures
   - Maintained
   - All Records
4. **Interactive Data Table** with:
   - Sortable columns
   - Inline editing
   - Pagination controls
   - Color-coded rows

## 🔧 Alternative Methods

### Method 1: Using npm scripts from root directory

**Terminal 1:**
```powershell
npm run dev:backend
```

**Terminal 2:**
```powershell
npm run dev:frontend
```

### Method 2: Using PowerShell scripts

**Terminal 1:**
```powershell
.\start-backend.ps1
```

**Terminal 2:**
```powershell
.\start-frontend.ps1
```

## ⚠️ Troubleshooting

### Backend Issues

**Error: "Cannot connect to database"**
- Check SQL Server is running
- Verify credentials in `backend/.env`
- Test connection with SQL Server Management Studio
- Ensure SQL Server allows remote connections

**Error: "Port 5000 already in use"**
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

**Error: "Module not found"**
```powershell
cd backend
npm install
npm run build
```

### Frontend Issues

**Error: "Failed to fetch"**
- Make sure backend is running on port 5000
- Check `frontend/.env` has correct API URL: `VITE_API_URL=http://localhost:5000/api`

**Error: "Port 5173 already in use"**
- Close other Vite instances
- Or use a different port: `npm run dev -- --port 3000`

**Blank page or errors in console**
- Open browser DevTools (F12)
- Check Console tab for errors
- Check Network tab for failed API calls

### Database Issues

**No records showing**
- Verify stored procedures exist in Ashley database:
  - `usp_ACAEquifaxHrGetStartEndDates`
  - `usp_ACAEquifaxHrGetMassUpdateCompanies`
  - `usp_ACAEquifaxHrMaintenanceGetRecords_V3`
  - `usp_ACAEquifaxHrUpdateMaintenanceRecords`
- Check database permissions for the user
- Verify `tblACAEquifaxHoursMaintenance` table exists

## 📊 Testing the Application

1. **Select a Company** from the dropdown
2. **Select "Need Maintenance"** from the maintenance type dropdown
3. **View the records** in the table
4. **Click a column header** to sort
5. **Click the edit icon** (pencil) on a row
6. **Modify a field** and click save (checkmark)
7. **Use pagination** controls at the bottom

## 🎉 Success Indicators

✅ Backend terminal shows: "Server is running at http://localhost:5000"  
✅ Frontend terminal shows: "Local: http://localhost:5173/"  
✅ Browser shows the application with navigation bar  
✅ Company dropdown loads companies from database  
✅ Table shows data when company and type are selected  

## 📚 Additional Resources

- **Features Guide**: [FEATURES.md](FEATURES.md)
- **Quick Start**: [QUICKSTART.md](QUICKSTART.md)
- **Setup Guide**: [SETUP.md](SETUP.md)
- **Deployment**: [DEPLOYMENT.md](DEPLOYMENT.md)
- **Project Summary**: [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)

## 💡 Tips

- Keep both terminal windows open while using the application
- The frontend has hot reload - changes to code will auto-refresh
- Check browser console (F12) for any errors
- Backend logs will show in the backend terminal

## 🆘 Still Having Issues?

1. Check all prerequisites are met
2. Verify database connection works
3. Check firewall settings
4. Review error messages in terminals
5. Check browser console for frontend errors

---

**You're all set! Enjoy your modern ACA Maintenance application! 🎊**

