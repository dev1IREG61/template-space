# API Test Instructions

## Test the API Call Directly

Open browser console on the subdomain page and run:

```javascript
// Get the auth token
const token = document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1] || localStorage.getItem('authToken');

console.log('Auth Token:', token ? 'Present' : 'Missing');

// Make the API call
fetch('https://esign-admin.signmary.com/api/domain-automation/domains/create_subdomain/', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    subdomain_name: 'testfrontend123',
    template_id: 3
  })
})
.then(res => res.json())
.then(data => {
  console.log('✅ Success:', data);
})
.catch(err => {
  console.error('❌ Error:', err);
});
```

## Compare with Postman

### Postman Request (Working):
```
POST https://esign-admin.signmary.com/api/domain-automation/domains/create_subdomain/
Headers:
  Content-Type: application/json
  Authorization: Bearer YOUR_TOKEN
Body:
{
  "subdomain_name": "myhospital",
  "template_id": 3
}
```

### Frontend Request (Check if same):
Open Network tab and compare:
- URL (should be identical)
- Headers (especially Authorization)
- Payload (should be identical)

## Check Backend Logs

If frontend call succeeds but CI/CD doesn't trigger, the issue is in the backend.

SSH to backend and check:
```bash
# Check Django logs
tail -f /var/log/django/app.log

# Or if using Docker
docker logs -f your-django-container

# Check for GitHub API calls
grep "github" /var/log/django/app.log
```

## Verify GitHub Actions Trigger

The backend should make this call after creating subdomain:

```python
POST https://api.github.com/repos/YOUR_ORG/YOUR_REPO/dispatches
Headers:
  Authorization: token YOUR_GITHUB_TOKEN
  Accept: application/vnd.github.v3+json
Body:
{
  "event_type": "deploy_template",
  "client_payload": {
    "user_id": "26",
    "template": "hospital-template",
    "domain": "myhospital.signmary.com",
    "webhook_url": "https://esign-admin.signmary.com/api/deployment-webhook/"
  }
}
```

## Quick Fix Test

If you want to manually trigger the workflow for testing:

```bash
curl -X POST \
  https://api.github.com/repos/YOUR_ORG/YOUR_REPO/dispatches \
  -H "Authorization: token YOUR_GITHUB_TOKEN" \
  -H "Accept: application/vnd.github.v3+json" \
  -d '{
    "event_type": "deploy_template",
    "client_payload": {
      "user_id": "26",
      "template": "hospital-template",
      "domain": "myhospital.signmary.com",
      "webhook_url": "https://esign-admin.signmary.com/api/deployment-webhook/"
    }
  }'
```

Then check GitHub Actions tab to see if workflow started.
