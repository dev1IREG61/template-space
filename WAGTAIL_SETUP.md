# Wagtail CMS Setup for Template Management

## Architecture

Each user gets their own Wagtail instance with pre-configured template content.

## Implementation Options

### Option 1: Docker Containers (Recommended)
Each user gets isolated Wagtail container:

```bash
# When user selects template
docker run -d \
  --name wagtail-user-${USER_ID} \
  -e TEMPLATE_ID=${TEMPLATE_ID} \
  -p ${UNIQUE_PORT}:8000 \
  your-wagtail-image:latest

# Template is pre-loaded via fixtures
python manage.py loaddata templates/${TEMPLATE_ID}.json
```

### Option 2: Wagtail Multi-Site
Single Wagtail instance, multiple sites:

```python
# settings.py
ALLOWED_HOSTS = ['*.example.com']

# When user signs up
from wagtail.models import Site
site = Site.objects.create(
    hostname=f'cms-{user_id}.example.com',
    site_name=f'{user.email} Site',
    root_page=template_page.copy()
)
```

## Template Structure

Each template has pre-built Wagtail pages:

```
templates/
├── business-1/
│   ├── fixtures.json       # Pre-configured pages
│   ├── images/            # Template images
│   └── streamfield.json   # Content blocks
├── portfolio-1/
└── blog-1/
```

## User Access Flow

1. **User gets credentials** → Frontend shows Wagtail URL
2. **User visits CMS URL** → `https://cms-user_123.example.com`
3. **User logs in** → Email + temp password
4. **User sees Wagtail admin** → Pre-loaded template pages
5. **User edits content** → Changes text, images, etc.
6. **Frontend fetches via API** → `GET /api/v2/pages/`
7. **React renders content** → Dynamic data from Wagtail

## Wagtail API Setup

```python
# settings.py
INSTALLED_APPS = [
    'wagtail.api.v2',
    'rest_framework',
]

# urls.py
from wagtail.api.v2.router import WagtailAPIRouter
api_router = WagtailAPIRouter('wagtailapi')
api_router.register_endpoint('pages', PagesAPIViewSet)

urlpatterns = [
    path('api/v2/', api_router.urls),
]
```

## Frontend Integration

```typescript
// Fetch user's content from their Wagtail
const response = await fetch(
  `${user.wagtailUrl}/api/v2/pages/?type=home.HomePage`
);
const data = await response.json();

// Render in React
<Hero title={data.items[0].title} />
```

## Quick Setup Script

```bash
#!/bin/bash
# provision-wagtail.sh

USER_ID=$1
TEMPLATE_ID=$2
EMAIL=$3

# Create Wagtail project from template
wagtail start mysite --template=templates/${TEMPLATE_ID}

# Setup database
python manage.py migrate
python manage.py loaddata templates/${TEMPLATE_ID}/fixtures.json

# Create superuser
python manage.py createsuperuser --noinput \
  --username=${EMAIL} \
  --email=${EMAIL}

# Start server
python manage.py runserver 0.0.0.0:8000
```

## Production Deployment

1. **AWS ECS/Fargate** - Container per user
2. **Kubernetes** - Pod per user with auto-scaling
3. **Railway/Render** - Deploy Wagtail instances
4. **Subdomain routing** - Nginx/Traefik to route users

## Database

- **Per-user DB**: PostgreSQL database per user
- **Shared DB**: Multi-tenant with site_id filtering

## Cost Optimization

- Shared Wagtail with multi-site (cheaper)
- Container hibernation for inactive users
- S3 for media files (shared across users)
