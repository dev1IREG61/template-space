# Complete User Flow - Template to Wagtail Management

## Step-by-Step Process

### 1. User Selects Template
- User browses template gallery
- Clicks "Preview" to see demo
- Clicks "Use Template" on desired template

### 2. User Signs Up
- Enters email address
- System creates account
- **Backend provisions Wagtail CMS automatically**

### 3. Wagtail Provisioning (Automatic)
```
✅ Creates isolated Wagtail instance
✅ Loads template content (pages, images, text)
✅ Creates admin user with email/password
✅ Configures subdomain (cms-user_123.example.com)
✅ Enables Wagtail API for frontend
```

### 4. Vercel Deployment (Automatic)
```
✅ Clones React template repository
✅ Sets WAGTAIL_API_URL environment variable
✅ Deploys to Vercel
✅ Returns live URL (template-user_123.vercel.app)
```

### 5. User Receives Credentials
```
🌐 Website URL: https://business-1-user_123.vercel.app
🔐 Wagtail CMS: https://cms-user_123.example.com/admin
   Username: user@email.com
   Password: temp_abc123
```

### 6. User Manages Content in Wagtail

#### Login to Wagtail
1. Click Wagtail CMS URL
2. Enter username (email) and password
3. Access Wagtail admin dashboard

#### Edit Content
```
Wagtail Admin Dashboard
├── Pages
│   ├── Home Page ✏️
│   │   ├── Hero Section (title, subtitle, image)
│   │   ├── Features Section (cards with icons)
│   │   └── CTA Section
│   ├── About Page ✏️
│   ├── Services/Portfolio ✏️
│   └── Contact Page ✏️
├── Images 🖼️
│   └── Upload/Replace images
└── Settings ⚙️
    └── Site settings
```

#### What User Can Edit:
- ✅ Text content (headings, paragraphs)
- ✅ Images (upload new, replace existing)
- ✅ Page structure (add/remove sections)
- ✅ SEO metadata (titles, descriptions)
- ✅ Navigation menu items
- ✅ Footer content

### 7. Frontend Fetches Content from Wagtail

#### React Template Integration
```typescript
// Frontend fetches from user's Wagtail API
const response = await fetch(
  'https://cms-user_123.example.com/api/v2/pages/?type=home.HomePage'
);
const pageData = await response.json();

// Render dynamic content
<Hero 
  title={pageData.title}
  subtitle={pageData.subtitle}
  image={pageData.hero_image}
/>
```

### 8. Content Updates Flow
```
User edits in Wagtail → Saves changes → Frontend fetches new data → Website updates
```

### 9. Custom Domain (Optional)
- User enters custom domain (example.com)
- System provides DNS records
- User adds records to domain provider
- Site becomes live on custom domain

## Technical Architecture

```
┌─────────────────┐
│  User Browser   │
└────────┬────────┘
         │
         ├─────────────────────────────────┐
         │                                 │
         ▼                                 ▼
┌─────────────────┐              ┌─────────────────┐
│  React Frontend │◄─────────────┤  Wagtail CMS    │
│  (Vercel)       │  API Calls   │  (User's)       │
│                 │              │                 │
│ - Template UI   │              │ - Content Mgmt  │
│ - Dynamic Data  │              │ - Admin Panel   │
└─────────────────┘              │ - API Endpoint  │
                                 └─────────────────┘
```

## Example: Business Template

### Pre-loaded Wagtail Pages:
1. **Home Page**
   - Hero: "Welcome to Your Business"
   - Services: 3 service cards
   - Testimonials: 2 testimonials
   - CTA: "Get Started Today"

2. **About Page**
   - Company story
   - Team members (3 profiles)
   - Mission/Vision

3. **Services Page**
   - Service listings
   - Pricing tables

4. **Contact Page**
   - Contact form
   - Address/Phone
   - Map embed

### User Customization:
- Change "Welcome to Your Business" → "Welcome to ABC Corp"
- Replace service cards with their services
- Upload team photos
- Update contact information
- Add/remove sections as needed

## Key Benefits

✅ **No coding required** - User edits via Wagtail GUI
✅ **Real-time updates** - Changes reflect immediately
✅ **Full control** - User owns their content
✅ **Professional CMS** - Wagtail's powerful editor
✅ **API-driven** - Frontend stays in sync
✅ **Scalable** - Each user isolated

## For Your Boss Demo

Show this flow:
1. Select template (10 seconds)
2. Enter email (5 seconds)
3. Get credentials (instant)
4. Login to Wagtail (10 seconds)
5. Edit homepage title (20 seconds)
6. Refresh website → See changes! (5 seconds)

**Total demo time: ~1 minute** 🎯
