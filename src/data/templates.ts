import type { Template } from '../types';

export const templates: Template[] = [
  {
    id: 'business-1',
    name: 'Corporate Pro',
    description: 'Professional business website with services, team, and contact sections',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=500',
    demoUrl: '/demo/business-1',
    category: 'Business',
    price: 49,
    rating: 4.5,
    totalRatings: 128,
    features: ['Responsive Design', 'Contact Forms', 'Team Profiles', 'Service Showcase'],
    previewUrl: 'https://preview-business.yourdomain.com',
    documentation: {
      gettingStarted: 'This professional business template is perfect for corporate websites. It includes sections for services, team members, testimonials, and contact information.',
      installation: '1. Download the template files\n2. Extract to your project directory\n3. Run `npm install` to install dependencies\n4. Configure your business details in config.js\n5. Run `npm start` to launch',
      customization: 'Customize colors in tailwind.config.js, update logo in /assets/logo.png, modify content in /data/content.json, and adjust layout in components.'
    }
  },
  {
    id: 'portfolio-1',
    name: 'Creative Portfolio',
    description: 'Showcase your work with stunning gallery and project pages',
    thumbnail: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=500',
    demoUrl: '/demo/portfolio-1',
    category: 'Portfolio',
    price: 39,
    rating: 4.8,
    totalRatings: 256,
    features: ['Project Gallery', 'Lightbox View', 'About Section', 'Contact Form'],
    previewUrl: 'https://preview-portfolio.yourdomain.com',
    documentation: {
      gettingStarted: 'Showcase your creative work with this stunning portfolio template. Features include project galleries, case studies, and an about section.',
      installation: '1. Clone or download the template\n2. Install dependencies with `npm install`\n3. Add your projects to /data/projects.json\n4. Update your bio in /data/about.json\n5. Deploy with `npm run build`',
      customization: 'Edit theme colors in styles/theme.css, replace project images in /public/projects/, update social links in config.js, and modify grid layout in components/Gallery.tsx.'
    }
  },
  {
    id: 'ecommerce-1',
    name: 'Shop Modern',
    description: 'E-commerce template with product listings and cart functionality',
    thumbnail: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=500',
    demoUrl: '/demo/ecommerce-1',
    category: 'E-commerce',
    price: 79,
    rating: 4.7,
    totalRatings: 189,
    features: ['Shopping Cart', 'Product Filters', 'Payment Integration', 'Order Management'],
    previewUrl: 'https://preview-shop.yourdomain.com',
    documentation: {
      gettingStarted: 'Modern e-commerce template with shopping cart, product management, and payment integration. Perfect for online stores of any size.',
      installation: '1. Download and extract files\n2. Run `npm install`\n3. Configure payment gateway in .env file\n4. Add products to /data/products.json\n5. Start with `npm run dev`',
      customization: 'Set up Stripe/PayPal keys in .env, customize product categories in config.js, modify cart behavior in store/cart.ts, and style with Tailwind classes.'
    }
  },
  {
    id: 'blog-1',
    name: 'Blog Minimal',
    description: 'Clean blog layout with article listings and reading experience',
    thumbnail: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=500',
    demoUrl: '/demo/blog-1',
    category: 'Blog',
    price: 29,
    rating: 4.3,
    totalRatings: 94,
    features: ['Article Management', 'Categories & Tags', 'Search Function', 'RSS Feed'],
    previewUrl: 'https://preview-blog.yourdomain.com',
    documentation: {
      gettingStarted: 'Minimalist blog template with clean typography and excellent reading experience. Supports markdown articles and categories.',
      installation: '1. Download template\n2. Install with `npm install`\n3. Create articles in /content/posts/ as .md files\n4. Configure site info in config.json\n5. Build with `npm run build`',
      customization: 'Adjust typography in styles/typography.css, modify article layout in components/Article.tsx, add custom categories in config.json, and change color scheme in theme.css.'
    }
  },
  {
    id: 'restaurant-1',
    name: 'Restaurant Deluxe',
    description: 'Menu showcase, reservations, and location for restaurants',
    thumbnail: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500',
    demoUrl: '/demo/restaurant-1',
    category: 'Restaurant',
    price: 59,
    rating: 4.6,
    totalRatings: 142,
    features: ['Menu Display', 'Online Reservations', 'Location Map', 'Gallery'],
    previewUrl: 'https://preview-restaurant.yourdomain.com',
    documentation: {
      gettingStarted: 'Restaurant template with menu display, online reservations, and location information. Perfect for cafes, restaurants, and food businesses.',
      installation: '1. Extract template files\n2. Run `npm install`\n3. Add menu items to /data/menu.json\n4. Configure reservation system in .env\n5. Launch with `npm start`',
      customization: 'Update menu items in /data/menu.json, add food images to /public/menu/, configure Google Maps API key in .env, and customize colors in tailwind.config.js.'
    }
  },
  {
    id: 'agency-1',
    name: 'Agency Bold',
    description: 'Creative agency template with case studies and team profiles',
    thumbnail: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=500',
    demoUrl: '/demo/agency-1',
    category: 'Agency',
    price: 69,
    rating: 4.9,
    totalRatings: 312,
    features: ['Case Studies', 'Team Profiles', 'Service Pages', 'Client Testimonials'],
    previewUrl: 'https://preview-agency.yourdomain.com',
    documentation: {
      gettingStarted: 'Bold agency template designed for creative agencies and studios. Includes case studies, team profiles, and service showcases.',
      installation: '1. Download and unzip\n2. Install dependencies: `npm install`\n3. Add case studies to /data/projects.json\n4. Update team info in /data/team.json\n5. Start dev server: `npm run dev`',
      customization: 'Modify brand colors in styles/variables.css, add team photos to /public/team/, update services in /data/services.json, and customize animations in components.'
    }
  }
];
