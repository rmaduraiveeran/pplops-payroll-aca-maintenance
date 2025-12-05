# ACA Maintenance - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Backend Dependencies

```bash
cd backend
npm install
```

**Note**: If you encounter network issues, try:
```bash
npm cache clean --force
npm install
```

### Step 2: Configure Database Connection

Edit `backend/.env`:
```env
PORT=5000
DB_SERVER=your_sql_server_name
DB_DATABASE=Ashley
DB_USER=your_username
DB_PASSWORD=your_password
DB_ENCRYPT=true
DB_TRUST_SERVER_CERTIFICATE=true
```

### Step 3: Start Backend Server

```bash
npm run dev
```

You should see: `Server running on port 5000`

### Step 4: Start Frontend (New Terminal)

```bash
cd frontend
npm run dev
```

You should see: `Local: http://localhost:5173/`

### Step 5: Open Application

Open your browser to: **http://localhost:5173**

## 🎯 Using the Application

### Navigation

1. **Select Company** (Level 1)
   - Click the "Select Company" dropdown in the navigation bar
   - Choose a company from the list

2. **Select Maintenance Type** (Level 2)
   - Click the maintenance type dropdown
   - Choose from:
     - **Need Maintenance** - Records requiring attention
     - **Validation Failures** - Records with validation issues
     - **Maintained** - Completed records
     - **All Records** - View everything

### Working with Records

1. **View Records**
   - Records appear in the table automatically after selecting company and type
   - Use column headers to sort (click to toggle ascending/descending)

2. **Edit a Record**
   - Click the edit icon (pencil) on any row
   - Modify the fields you need to change
   - Click the save icon (checkmark) to save
   - Click the cancel icon (X) to discard changes

3. **Pagination**
   - Use the page controls at the bottom to navigate
   - Change "Rows per page" to see more/fewer records
   - Jump to first/last page with the double arrow buttons

### Visual Indicators

- **Red rows**: Terminated employees
- **Yellow rows**: Unmaintained records
- **Green badges**: Included records
- **Red badges**: Excluded records

## 🔧 Troubleshooting

### Backend won't start
```bash
# Check if port 5000 is already in use
netstat -ano | findstr :5000

# Try a different port in backend/.env
PORT=5001
```

### Frontend can't connect to backend
```bash
# Verify backend is running
curl http://localhost:5000/api/health

# Check frontend/.env
VITE_API_URL=http://localhost:5000/api
```

### Database connection fails
- Verify SQL Server is running
- Check credentials in backend/.env
- Test connection with SQL Server Management Studio
- Ensure SQL Server allows remote connections

### No records showing
- Verify you've selected both a company AND maintenance type
- Check browser console for errors (F12)
- Verify stored procedures exist in database

## 📱 Browser Support

- Chrome (recommended)
- Edge
- Firefox
- Safari

## 🎨 Features at a Glance

✅ Two-level navigation (Company → Maintenance Type)  
✅ Interactive data table with sorting  
✅ Inline editing  
✅ Pagination with customizable page sizes  
✅ Color-coded status indicators  
✅ Smooth animations and transitions  
✅ Responsive design  
✅ Real-time updates  

## 📚 More Information

- **Full Setup Guide**: See [SETUP.md](SETUP.md)
- **Deployment Guide**: See [DEPLOYMENT.md](DEPLOYMENT.md)
- **Project Summary**: See [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)
- **Architecture**: See [README.md](README.md)

## 🆘 Need Help?

1. Check the browser console (F12) for errors
2. Check backend terminal for error messages
3. Review the documentation files
4. Contact the development team

## 🎉 You're Ready!

The application is now running and ready to use. Enjoy the modern, colorful interface!

