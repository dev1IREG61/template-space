# Backend Fix Required: GitHub Actions Not Triggering

## Issue Confirmed
✅ Frontend API call works (Status 201)
✅ Subdomain created successfully
✅ DNS records created
❌ GitHub Actions workflow NOT triggered

## Root Cause
Your Django backend is returning success but not dispatching the GitHub Actions workflow event.

## Fix Required in Backend

### 1. Add GitHub Dispatch After Subdomain Creation

In your `create_subdomain` view (Django):

```python
from django.conf import settings
import requests
import logging

logger = logging.getLogger(__name__)

def create_subdomain(request):
    # ... your existing code to create subdomain ...
    
    # After successful subdomain creation:
    domain = Domain.objects.create(...)
    
    # 🔥 ADD THIS: Trigger GitHub Actions
    try:
        trigger_github_deployment(
            user_id=str(domain.id),
            template_folder=domain.template.folder_name,  # e.g., "hospital-template"
            domain_name=domain.domain_name,  # e.g., "myhos.signmary.com"
            webhook_url=f"{settings.BACKEND_URL}/api/deployment-webhook/"
        )
        logger.info(f"✅ GitHub workflow triggered for {domain.domain_name}")
    except Exception as e:
        logger.error(f"❌ Failed to trigger GitHub workflow: {str(e)}")
        # Don't fail the request, just log the error
    
    return Response({
        "domain": DomainSerializer(domain).data,
        "frontend_url": f"https://{domain.domain_name}",
        "cms_url": settings.CMS_URL,
        "status": "deployment_started"
    })


def trigger_github_deployment(user_id, template_folder, domain_name, webhook_url):
    """Trigger GitHub Actions workflow via repository_dispatch"""
    
    github_token = settings.GITHUB_TOKEN
    repo_owner = settings.GITHUB_REPO_OWNER  # e.g., "your-org"
    repo_name = settings.GITHUB_REPO_NAME    # e.g., "your-repo"
    
    url = f"https://api.github.com/repos/{repo_owner}/{repo_name}/dispatches"
    
    headers = {
        "Authorization": f"token {github_token}",
        "Accept": "application/vnd.github.v3+json",
        "Content-Type": "application/json"
    }
    
    payload = {
        "event_type": "deploy_template",
        "client_payload": {
            "user_id": user_id,
            "template": template_folder,
            "domain": domain_name,
            "webhook_url": webhook_url
        }
    }
    
    logger.info(f"Dispatching to GitHub: {payload}")
    
    response = requests.post(url, headers=headers, json=payload, timeout=10)
    response.raise_for_status()
    
    logger.info(f"GitHub dispatch response: {response.status_code}")
    
    return response
```

### 2. Add Settings to settings.py

```python
# GitHub Actions Configuration
GITHUB_TOKEN = env('GITHUB_TOKEN')  # Your GitHub Personal Access Token
GITHUB_REPO_OWNER = env('GITHUB_REPO_OWNER', default='your-org')
GITHUB_REPO_NAME = env('GITHUB_REPO_NAME', default='your-repo')
BACKEND_URL = env('BACKEND_URL', default='https://esign-admin.signmary.com')
CMS_URL = env('CMS_URL', default='https://esign-admin.signmary.com/admin/pages/')
```

### 3. Add to .env

```bash
GITHUB_TOKEN=ghp_your_github_personal_access_token
GITHUB_REPO_OWNER=your-github-username-or-org
GITHUB_REPO_NAME=your-repository-name
BACKEND_URL=https://esign-admin.signmary.com
```

### 4. Create GitHub Personal Access Token

1. Go to GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate new token with these permissions:
   - `repo` (Full control of private repositories)
   - Or minimum: `repo:status` and `public_repo`
3. Copy the token and add to your .env file

### 5. Verify Workflow File

Ensure `.github/workflows/deploy.yml` has:

```yaml
name: Deploy Template with Rollback Support

on:
  repository_dispatch:
    types: [deploy_template]  # Must match event_type in dispatch

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    env:
      USER_ID: ${{ github.event.client_payload.user_id }}
      TEMPLATE: ${{ github.event.client_payload.template }}
      DOMAIN: ${{ github.event.client_payload.domain }}
      WEBHOOK_URL: ${{ github.event.client_payload.webhook_url }}
    
    steps:
      # ... your deployment steps
```

## Test the Fix

### 1. Test GitHub Dispatch Manually

```bash
curl -X POST \
  https://api.github.com/repos/YOUR_ORG/YOUR_REPO/dispatches \
  -H "Authorization: token YOUR_GITHUB_TOKEN" \
  -H "Accept: application/vnd.github.v3+json" \
  -d '{
    "event_type": "deploy_template",
    "client_payload": {
      "user_id": "3",
      "template": "hospital-template",
      "domain": "myhos.signmary.com",
      "webhook_url": "https://esign-admin.signmary.com/api/deployment-webhook/"
    }
  }'
```

If this works, check GitHub Actions tab for the workflow run.

### 2. Test from Frontend

After implementing the backend fix:
1. Go to frontend
2. Select a template
3. Enter subdomain
4. Click "Deploy Template"
5. Check GitHub Actions tab - workflow should start

## Expected Flow

1. User submits subdomain → Frontend calls API ✅
2. Backend creates subdomain → Returns success ✅
3. Backend dispatches GitHub event → **THIS IS MISSING** ❌
4. GitHub Actions workflow starts → Deploys to VPS
5. Webhook notifies backend → Updates status
6. User sees live site

## Quick Debug

Add this to your Django view to see if it's being called:

```python
logger.info(f"🔍 Creating subdomain: {request.data}")
logger.info(f"🔍 Template folder: {template.folder_name}")
logger.info(f"🔍 About to trigger GitHub...")

# Call trigger function here

logger.info(f"🔍 GitHub trigger completed")
```

Then check your Django logs when frontend makes the call.
