# ACA Maintenance Application - Deployment Guide

## Overview

This document provides instructions for deploying the ACA Maintenance application to production environments.

## Architecture

- **Frontend**: React SPA (Single Page Application) built with Vite
- **Backend**: Node.js/Express REST API
- **Database**: Microsoft SQL Server (existing Ashley database)

## Prerequisites

### Server Requirements
- Windows Server 2016+ or Linux server
- Node.js 18+ LTS
- IIS (for Windows) or Nginx (for Linux)
- SQL Server access (existing Ashley database)
- SSL certificate (for HTTPS)

### Network Requirements
- Backend server must have access to SQL Server
- Frontend must be accessible to end users
- CORS configured properly between frontend and backend

## Backend Deployment

### 1. Build the Backend

```bash
cd backend
npm install --production
npm run build
```

This creates a `dist` folder with compiled JavaScript.

### 2. Configure Environment Variables

Create a `.env` file in the backend directory:

```env
PORT=5000
NODE_ENV=production
DB_SERVER=production_sql_server
DB_DATABASE=Ashley
DB_USER=aca_app_user
DB_PASSWORD=secure_password_here
DB_ENCRYPT=true
DB_TRUST_SERVER_CERTIFICATE=false
```

**Security Notes:**
- Use a dedicated SQL Server account with minimal permissions
- Store sensitive credentials in a secure vault (Azure Key Vault, AWS Secrets Manager, etc.)
- Enable SSL/TLS for database connections
- Use environment-specific configuration files

### 3. Deploy Backend

**Option A: Windows Server with IIS**

1. Install iisnode module
2. Create a new IIS site
3. Configure web.config for Node.js
4. Point to the backend directory
5. Set up application pool with appropriate permissions

**Option B: Linux with PM2**

```bash
# Install PM2 globally
npm install -g pm2

# Start the application
cd backend
pm2 start dist/server.js --name aca-maintenance-api

# Save PM2 configuration
pm2 save

# Set up PM2 to start on boot
pm2 startup
```

**Option C: Docker**

Create a `Dockerfile` in the backend directory:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY dist ./dist
EXPOSE 5000
CMD ["node", "dist/server.js"]
```

Build and run:
```bash
docker build -t aca-maintenance-api .
docker run -d -p 5000:5000 --env-file .env aca-maintenance-api
```

### 4. Set Up Reverse Proxy

Configure Nginx or IIS to proxy requests to the Node.js backend:

**Nginx Example:**
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Frontend Deployment

### 1. Build the Frontend

```bash
cd frontend
npm install
npm run build
```

This creates a `dist` folder with optimized static files.

### 2. Configure Environment Variables

Create a `.env.production` file:

```env
VITE_API_URL=https://api.yourdomain.com/api
```

Rebuild after changing environment variables:
```bash
npm run build
```

### 3. Deploy Frontend

**Option A: IIS (Windows)**

1. Create a new IIS site
2. Point to the `frontend/dist` directory
3. Install URL Rewrite module
4. Add web.config for SPA routing:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <rule name="React Routes" stopProcessing="true">
          <match url=".*" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
          </conditions>
          <action type="Rewrite" url="/" />
        </rule>
      </rules>
    </rewrite>
  </system.webServer>
</configuration>
```

**Option B: Nginx (Linux)**

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/aca-maintenance/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

**Option C: Azure Static Web Apps / AWS S3 + CloudFront**

Upload the `dist` folder contents to your cloud storage service and configure CDN.

## SSL/TLS Configuration

### Using Let's Encrypt (Free)

```bash
# Install certbot
sudo apt-get install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d yourdomain.com -d api.yourdomain.com

# Auto-renewal is configured automatically
```

### Using Commercial Certificate

1. Purchase SSL certificate
2. Install on IIS or configure in Nginx
3. Update frontend .env to use HTTPS URLs

## Database Configuration

### Create Dedicated SQL User

```sql
-- Create login
CREATE LOGIN aca_maintenance_app WITH PASSWORD = 'SecurePassword123!';

-- Create user in Ashley database
USE Ashley;
CREATE USER aca_maintenance_app FOR LOGIN aca_maintenance_app;

-- Grant execute permissions on stored procedures only
GRANT EXECUTE ON usp_ACAEquifaxHrGetStartEndDates TO aca_maintenance_app;
GRANT EXECUTE ON usp_ACAEquifaxHrGetMassUpdateCompanies TO aca_maintenance_app;
GRANT EXECUTE ON usp_ACAEquifaxHrHasUnmaintenancedRecords TO aca_maintenance_app;
GRANT EXECUTE ON usp_ACAEquifaxHrMaintenanceGetRecords_V3 TO aca_maintenance_app;
GRANT EXECUTE ON usp_ACAEquifaxHrUpdateMaintenanceRecords TO aca_maintenance_app;
GRANT EXECUTE ON usp_ACAEquifaxHrGetMassUpdateData TO aca_maintenance_app;
```

## Monitoring and Logging

### Backend Logging

Consider using:
- Winston for structured logging
- Application Insights (Azure)
- CloudWatch (AWS)
- ELK Stack (Elasticsearch, Logstash, Kibana)

### Health Checks

The backend includes a health check endpoint:
- `GET /api/health` - Returns 200 OK if server is running

Set up monitoring to ping this endpoint regularly.

### Performance Monitoring

- Monitor API response times
- Track database query performance
- Set up alerts for errors and slow queries

## Security Checklist

- [ ] HTTPS enabled for all endpoints
- [ ] CORS configured with specific origins (not *)
- [ ] SQL injection prevention (parameterized queries)
- [ ] Input validation on all API endpoints
- [ ] Rate limiting configured
- [ ] SQL Server user has minimal permissions
- [ ] Environment variables secured
- [ ] Regular security updates applied
- [ ] Firewall rules configured
- [ ] Authentication/Authorization implemented (if required)

## Rollback Plan

1. Keep previous version deployed in separate directory
2. Document current configuration
3. Have database backup ready
4. Test rollback procedure in staging environment

## Post-Deployment Verification

1. Access frontend URL
2. Verify navigation works
3. Test company selection
4. Test maintenance type filtering
5. Test record editing and saving
6. Check browser console for errors
7. Verify API calls in network tab
8. Test on different browsers
9. Test on mobile devices

## Support and Maintenance

- Monitor error logs daily
- Review performance metrics weekly
- Apply security patches monthly
- Back up database regularly
- Document any configuration changes

## Troubleshooting

### Frontend shows blank page
- Check browser console for errors
- Verify API URL is correct
- Check CORS configuration

### API returns 500 errors
- Check backend logs
- Verify database connection
- Test stored procedures manually

### Slow performance
- Check database query performance
- Review API response times
- Consider adding caching
- Optimize database indexes

## Contact

For deployment issues, contact the development team.

