export interface Template {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  demoUrl: string;
  category: string;
  price: number;
  rating: number;
  totalRatings: number;
}

export interface User {
  id: string;
  email: string;
  siteId?: string;
  wagtailUrl?: string;
  wagtailUsername?: string;
  wagtailPassword?: string;
  vercelUrl?: string;
  customDomain?: string;
}

export interface DeploymentStatus {
  status: 'pending' | 'deploying' | 'success' | 'failed';
  url?: string;
  message?: string;
}

export interface CartItem {
  template: Template;
  addedAt: string;
}

export interface Purchase {
  id: string;
  templateId: string;
  template: Template;
  purchasedAt: string;
  wagtailUrl?: string;
  vercelUrl?: string;
}
