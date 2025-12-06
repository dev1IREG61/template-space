# Troubleshooting: CI/CD Pipeline Not Triggering

## Problem
- Subdomain page shows `.signmary.com` ✅ (Fixed)
- API call works in Postman ✅
- API call from frontend doesn't trigger CI/CD ❌

## Root Cause Analysis

Since Postman works but frontend doesn't trigger CI/CD, the issue is likely:

### 1. Backend Not Dispatching GitHub Event
The backend API might be:
- Returning success without actually dispatching to GitHub
- Having different code paths for different requests
- Failing silently when dispatching to GitHub

### 2. Request Differences
Check if frontend request differs from Postman:
- Different authentication token
- Different headers
- Different payload format (though unlikely)

## Solution Steps

### Step 1: Add Backend Logging
In your Django backend, add logging to the subdomain creation endpoint:

```python
import logging
logger = logging.getLogger(__name__)

def create_subdomain(request):
    logger.info(f"Subdomain creation request: {request.data}")
    
    # ... create subdomain ...
    
    logger.info(f"Dispatching to GitHub for domain: {domain.domain_name}")
    
    try:
        response = dispatch_github_workflow(...)
        logger.info(f"GitHub dispatch response: {response.status_code}")
    except Exception as e:
        logger.error(f"GitHub dispatch failed: {str(e)}")
    
    return Response(data)
```

### Step 2: Verify GitHub Dispatch Function
Make sure your backend has this function and it's being called:

```python
def dispatch_github_workflow(user_id, template_folder, domain, webhook_url):
    import requests
    
    github_token = settings.GITHUB_TOKEN
    repo_owner = settings.GITHUB_REPO_OWNER
    repo_name = settings.GITHUB_REPO_NAME
    
    url = f"https://api.github.com/repos/{repo_owner}/{repo_name}/dispatches"
    
    headers = {
        "Authorization": f"token {github_token}",
        "Accept": "application/vnd.github.v3+json"
    }
    
    payload = {
        "event_type": "deploy_template",
        "client_payload": {
            "user_id": str(user_id),
            "template": template_folder,
            "domain": domain,
            "webhook_url": webhook_url
        }
    }
    
    response = requests.post(url, headers=headers, json=payload)
    response.raise_for_status()
    
    return response
```

### Step 3: Check GitHub Token Permissions
Your GitHub token needs these permissions:
- `repo` (full control)
- Or at minimum: `repo:status` and `public_repo`

### Step 4: Verify Workflow File
Check `.github/workflows/deploy.yml`:

```yaml
name: Deploy Template with Rollback Support

on:
  repository_dispatch:
    types: [deploy_template]  # Must match event_type in dispatch

jobs:
  deploy:
    runs-on: ubuntu-latest
    # ... rest of workflow
```

### Step 5: Test GitHub Dispatch Manually
Run this curl command to test if GitHub Actions responds:

```bash
curl -X POST \
  https://api.github.com/repos/YOUR_ORG/YOUR_REPO/dispatches \
  -H "Authorization: token YOUR_GITHUB_TOKEN" \
  -H "Accept: application/vnd.github.v3+json" \
  -d '{
    "event_type": "deploy_template",
    "client_payload": {
      "user_id": "test",
      "template": "hospital-template",
      "domain": "test.signmary.com",
      "webhook_url": "https://esign-admin.signmary.com/api/webhook/"
    }
  }'
```

If this works, the issue is in your backend dispatch code.

## Frontend Changes (Already Done)

✅ Fixed domain display to show `.signmary.com`
✅ Added detailed console logging
✅ Added error handling
✅ Correct API payload format

## Next Steps

1. **Check browser console** - Look for the logs we added
2. **Check Network tab** - Verify API call is made and succeeds
3. **Check backend logs** - See if GitHub dispatch is being called
4. **Check GitHub Actions** - See if any workflows are triggered
5. **Test manual dispatch** - Verify GitHub Actions workflow works

## Most Likely Issue

Based on "works in Postman but not from frontend", the backend probably:
- Has a condition that's not met by frontend requests
- Is failing to dispatch to GitHub but still returning success
- Has different code paths for different authentication methods

**Action Required:** Add logging to backend and check what happens when frontend makes the call vs when Postman makes the call.
