# Subdomain Deployment Flow

## Overview
The application now uses a subdomain-based deployment flow instead of the previous purchase/auth flow.

## User Flow

1. **Template Selection** - User browses templates and clicks "Use Template"
2. **Subdomain Entry** - User enters their desired subdomain (e.g., "mysite")
3. **Deployment** - CI/CD pipeline is triggered automatically
4. **Success** - User sees their live site at `subdomain.dogskansascity.com`

## Technical Implementation

### New Pages

#### SubdomainPage (`/subdomain`)
- User enters subdomain name
- Validates subdomain format (lowercase, alphanumeric, hyphens only)
- Calls API to create subdomain and trigger deployment
- Navigates to DeploymentPage on success

### Updated Pages

#### DeploymentPage (`/deploy`)
- Shows CI/CD pipeline progress with stages:
  - Building template
  - Uploading to VPS
  - Configuring Apache
  - Setting up SSL certificate
  - Finalizing deployment
- Displays deployment details from API response
- Shows frontend URL and CMS URL

#### TemplateGallery (`/`)
- Updated to navigate to `/subdomain` instead of `/auth`

#### CartPage (`/cart`)
- Updated to navigate to `/subdomain` instead of `/auth`

### API Integration

#### New Endpoint
```typescript
api.createSubdomain(subdomainName: string, templateId: number)
```

**Request:**
```json
POST /api/domain-automation/domains/create_subdomain/
{
  "subdomain_name": "mysite",
  "template_id": 3
}
```

**Response:**
```json
{
  "domain": {
    "id": 26,
    "domain_type": "subdomain",
    "domain_name": "mysite.dogskansascity.com",
    "status": "active",
    "dns_verified": true,
    "a_record_ip": "46.202.176.105",
    "dns_records": [...],
    "template": {...}
  },
  "frontend_url": "https://mysite.dogskansascity.com",
  "cms_url": "https://esign-admin.signmary.com/admin/pages/",
  "status": "deployment_started"
}
```

### CI/CD Pipeline

The GitHub Actions workflow is triggered automatically when a subdomain is created:

**Workflow:** `Deploy Template with Rollback Support`

**Stages:**
1. Notify deployment started
2. Checkout repository
3. Setup Node.js
4. Build template
5. Backup existing deployment (if any)
6. Prepare deployment directory
7. Upload build to VPS
8. Verify upload
9. Enable Apache modules
10. Configure Apache virtual host
11. Setup SSL certificate
12. Set correct permissions
13. Log deployment
14. Notify deployment complete

**Rollback Support:**
- Automatic backup before deployment
- Rollback on upload failure
- Rollback on Apache configuration failure
- Keeps last 5 backups

### Data Storage

Purchases are stored in localStorage with the following structure:
```json
{
  "id": "26_3",
  "templateId": "hospital",
  "template": {...},
  "purchasedAt": "2025-12-04T13:20:00Z",
  "frontendUrl": "https://mysite.dogskansascity.com",
  "cmsUrl": "https://esign-admin.signmary.com/admin/pages/",
  "domainName": "mysite.dogskansascity.com",
  "status": "deployment_started"
}
```

## Removed Components

- **AuthPage** - No longer needed (kept for backward compatibility but not used in main flow)
- Purchase/payment flow removed
- Email collection removed

## Environment Variables

No new environment variables required. Uses existing:
- `VITE_API_URL` - Backend API URL

## Testing

To test the flow:
1. Sign in to the application
2. Browse templates
3. Click "Use Template" on any template
4. Enter a subdomain name (e.g., "test123")
5. Click "Deploy Template"
6. Watch the deployment progress
7. Visit the deployed site

## Notes

- Subdomain names must be unique
- Only lowercase letters, numbers, and hyphens allowed
- DNS is configured automatically
- SSL certificate is set up automatically (may take a few minutes)
- Deployment typically takes 2-3 minutes
