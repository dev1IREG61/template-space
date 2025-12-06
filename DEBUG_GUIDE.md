# Debugging Guide for Subdomain Deployment

## Issue: CI/CD Pipeline Not Triggering

### Check Browser Console

1. Open browser DevTools (F12)
2. Go to Console tab
3. Enter a subdomain and click "Deploy Template"
4. Look for these logs:

```
Creating subdomain: { subdomain: "myhospital", templateId: 3 }
API Request: { url: "...", payload: {...} }
API Response: { domain: {...}, frontend_url: "...", ... }
```

### Verify API Call

Check the Network tab in DevTools:
1. Look for POST request to `/api/domain-automation/domains/create_subdomain/`
2. Check Request Payload:
   ```json
   {
     "subdomain_name": "myhospital",
     "template_id": 3
   }
   ```
3. Check Response (should be 200 or 201):
   ```json
   {
     "domain": {
       "id": 26,
       "domain_name": "myhospital.signmary.com",
       ...
     },
     "frontend_url": "https://myhospital.signmary.com",
     "cms_url": "https://esign-admin.signmary.com/admin/pages/",
     "status": "deployment_started"
   }
   ```

### Common Issues

#### 1. Wrong Template ID
**Problem:** Template ID might be undefined or incorrect
**Solution:** Check console log for `templateId` value

**Fix if needed:**
```typescript
// In SubdomainPage.tsx, add more logging:
console.log('Template:', template);
console.log('Template ID:', template.templateId);
console.log('Template string ID:', template.id);
```

#### 2. Authentication Issue
**Problem:** API requires authentication but token is missing/expired
**Solution:** Check if you're logged in, check Network tab for 401 errors

#### 3. Backend Not Triggering GitHub Actions
**Problem:** API returns success but GitHub Actions workflow doesn't start
**Solution:** This is a backend issue. Check:

1. Backend logs for webhook dispatch
2. GitHub Actions workflow file exists
3. GitHub token/secrets are configured
4. Webhook URL is correct

**Backend should dispatch:**
```python
# In your Django backend
import requests

def trigger_github_workflow(user_id, template, domain, webhook_url):
    github_token = settings.GITHUB_TOKEN
    repo = "your-org/your-repo"
    
    response = requests.post(
        f"https://api.github.com/repos/{repo}/dispatches",
        headers={
            "Authorization": f"token {github_token}",
            "Accept": "application/vnd.github.v3+json"
        },
        json={
            "event_type": "deploy_template",
            "client_payload": {
                "user_id": user_id,
                "template": template,
                "domain": domain,
                "webhook_url": webhook_url
            }
        }
    )
    return response
```

### Testing Steps

1. **Test API directly with curl:**
```bash
curl -X POST https://esign-admin.signmary.com/api/domain-automation/domains/create_subdomain/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "subdomain_name": "test123",
    "template_id": 3
  }'
```

2. **Check GitHub Actions:**
   - Go to your GitHub repository
   - Click "Actions" tab
   - Look for workflow runs
   - Check if "Deploy Template with Rollback Support" workflow was triggered

3. **Check Backend Logs:**
   - SSH into your backend server
   - Check Django logs
   - Look for GitHub API dispatch calls
   - Check for any errors

### Frontend Changes Summary

The frontend is now correctly:
1. ✅ Collecting subdomain name
2. ✅ Calling API with correct payload
3. ✅ Handling response
4. ✅ Showing deployment progress
5. ✅ Displaying correct domain (.signmary.com)

### If CI/CD Still Not Triggering

The issue is likely in the **backend**. Check:

1. **GitHub Webhook Configuration:**
   - Repository settings → Webhooks
   - Verify webhook URL
   - Check recent deliveries

2. **GitHub Actions Workflow:**
   - File: `.github/workflows/deploy.yml`
   - Event type: `repository_dispatch`
   - Event name: `deploy_template`

3. **Backend GitHub API Call:**
   - Verify GitHub token has correct permissions
   - Check if dispatch API call is being made
   - Verify repository name is correct

### Quick Test

Run this in browser console after entering subdomain:
```javascript
// Check what's being sent
console.log('Subdomain:', document.querySelector('input[type="text"]').value);
console.log('Template ID from state:', /* check React DevTools */);
```

### Expected Flow

1. User enters subdomain → Frontend validates
2. Frontend calls API → Backend creates DNS records
3. Backend dispatches GitHub event → GitHub Actions triggered
4. GitHub Actions runs → Deploys to VPS
5. Deployment completes → User sees live site

**Current Status:** Steps 1-2 work (Postman test successful)
**Issue:** Step 3 (GitHub dispatch) not happening from frontend call

**Most Likely Cause:** Backend might be checking for something in the request that's different between Postman and frontend (headers, auth, payload format, etc.)
