import axios from "axios";
import type { User, DeploymentStatus, Template } from "../types";
import Cookies from "js-cookie";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const getAuthToken = () => {
  return Cookies.get("token") || localStorage.getItem("authToken") || "";
};

const apiClient = axios.create({
  baseURL: API_BASE,
});

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = Cookies.get("refreshToken");
        if (!refreshToken) {
          window.location.href = "/signin";
          return Promise.reject(error);
        }

        const { data } = await axios.post(`${API_BASE}/auth/token/refresh/`, {
          refresh: refreshToken,
        });

        Cookies.set("token", data.access, { path: "/" });
        localStorage.setItem("authToken", data.access);
        originalRequest.headers.Authorization = `Bearer ${data.access}`;

        return apiClient(originalRequest);
      } catch (refreshError) {
        Cookies.remove("token", { path: "/" });
        Cookies.remove("refreshToken", { path: "/" });
        localStorage.removeItem("authToken");
        window.location.href = "/signin";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export const api = {
  async getTemplates(): Promise<Template[]> {
    try {
      const { data } = await apiClient.get("/domain-automation/templates/");
      const results = data.results || data;
      return results.map((t: any) => {
        const featuresData =
          typeof t.features === "object" &&
          !Array.isArray(t.features) &&
          t.features.keyFeatures
            ? Object.entries(t.features.keyFeatures).map(
                ([key, value]: [string, any]) => ({
                  title: value.title,
                  items: value.features || [],
                })
              )
            : [];

        return {
          id: t.slug || `template-${t.id}`,
          templateId: t.id, // Store numeric ID for API calls
          name: t.name,
          description: t.description,
          thumbnail: t.preview_image?.url
            ? `https://esign-admin.signmary.com${t.preview_image.url}`
            : t.thumbnail?.url
            ? `https://esign-admin.signmary.com${t.thumbnail.url}`
            : "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=500",
          demoUrl: t.preview_url || `/demo/${t.slug || t.id}`,
          category: t.display_category,
          price: 49,
          rating: 4.5,
          totalRatings: 100,
          features: featuresData,
          previewUrl: t.preview_url,
          blogContent: t.blog_content || "",
          documentation: t.blog_content
            ? {
                gettingStarted: t.blog_content.split("\n\n")[0] || "",
                installation:
                  t.blog_content.split("## Installation")[1]?.split("##")[0] ||
                  "Installation instructions coming soon",
                customization:
                  t.blog_content.split("## Customization")[1]?.split("##")[0] ||
                  "Customization guide coming soon",
              }
            : undefined,
        };
      });
    } catch (error: any) {
      if (error.response?.status === 401) {
        console.warn(
          "Templates API requires authentication, using fallback data"
        );
      }
      throw error;
    }
  },

  async getTemplateBySlug(slug: string): Promise<Template | null> {
    try {
      // Try to get all templates and find by slug
      const templates = await this.getTemplates();
      return templates.find((t) => t.id === slug) || null;
    } catch {
      return null;
    }
  },

  async createUser(email: string, templateId: string): Promise<User> {
    const { data } = await apiClient.post("/users", { email, templateId });
    return data;
  },

  async deployToVercel(
    userId: string,
    templateId: string
  ): Promise<DeploymentStatus> {
    const { data } = await apiClient.post("/deploy", { userId, templateId });
    return data;
  },

  async getDeploymentStatus(userId: string): Promise<DeploymentStatus> {
    const { data } = await apiClient.get(`/deploy/${userId}`);
    return data;
  },

  async setupCustomDomain(
    userId: string,
    domain: string
  ): Promise<{ success: boolean }> {
    const { data } = await apiClient.post("/domain", { userId, domain });
    return data;
  },

  async createSubdomain(
    subdomainName: string,
    templateId: number
  ): Promise<any> {
    const { data } = await apiClient.post(
      "/domain-automation/domains/create_subdomain/",
      {
        subdomain_name: subdomainName,
        template_id: templateId,
      }
    );
    return data;
  },

  async getUserDomains(): Promise<any[]> {
    const { data } = await apiClient.get("/domain-automation/domains/");
    return data.results || data;
  },

  async verifyDNS(domainId: number): Promise<any> {
    const { data } = await apiClient.post(
      `/domain-automation/domains/${domainId}/verify_dns/`
    );
    return data;
  },

  async setupSSL(domainId: number): Promise<any> {
    const { data } = await apiClient.post(
      `/domain-automation/domains/${domainId}/setup_ssl/`
    );
    return data;
  },
};
