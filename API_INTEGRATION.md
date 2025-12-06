# API Integration Guide

## Backend API Endpoint
```
POST https://esign-admin.signmary.com/api/domain-automation/domains/create_subdomain/
```

## Request Format
```json
{
  "subdomain_name": "newdomain09",
  "template_id": 1
}
```

## Response Format
```json
{
  "domain": {
    "id": 22,
    "domain_type": "subdomain",
    "domain_name": "newdomain09.dogskansascity.com",
    "status": "active",
    "dns_verified": true,
    "a_record_ip": "46.202.176.105",
    "txt_record_value": "",
    "dns_records": [...],
    "template": {
      "id": 1,
      "name": "signmary",
      "slug": "signmary",
      "folder_name": "signmary-template",
      ...
    },
    "frontend_site_url": "https://newdomain09.dogskansascity.com",
    "created_at": "2025-12-06T06:47:40.403539Z",
    "updated_at": "2025-12-06T06:47:54.759575Z"
  },
  "frontend_url": "https://newdomain09.dogskansascity.com",
  "cms_url": "https://esign-admin.signmary.com/admin/pages/",
  "status": "active"
}
```

## Frontend Changes Made

### 1. API Service (`src/services/api.ts`)
- Updated `createSubdomain()` to match backend request/response
- Added `getUserDomains()` to fetch user's domains
- Added `verifyDNS()` for DNS verification
- Added `setupSSL()` for SSL certificate setup

### 2. Subdomain Page (`src/pages/SubdomainPage.tsx`)
- Simplified request handling
- Updated to use backend response structure
- Stores domain data in localStorage for dashboard

### 3. Deployment Page (`src/pages/DeploymentPage.tsx`)
- Updated to show actual backend deployment status
- Displays DNS verification status
- Shows template information from backend response
- Updated deployment stages to match backend process

### 4. Dashboard Page (`src/pages/DashboardPage.tsx`)
- Updated to display `frontendUrl` and `cmsUrl` from backend
- Shows domain name and DNS status
- Displays deployment status from backend

## Data Flow

1. User enters subdomain name → Frontend sends to backend
2. Backend creates subdomain, configures Apache, sets up SSL
3. Backend returns complete deployment data
4. Frontend stores data and shows deployment status
5. User can access live site and CMS from dashboard

## Authentication
All API calls use Bearer token authentication via `Authorization` header.
