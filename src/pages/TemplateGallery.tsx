import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ShoppingCart, LayoutDashboard, Heart } from "lucide-react";
import type { Template } from "../types";
import { templates as fallbackTemplates } from "../data/templates";
import { api } from "../services/api";
import TemplateCard from "../components/TemplateCard";
import PreviewModal from "../components/PreviewModal";
import WelcomeModal from "../components/WelcomeModal";
import GuidedTour from "../components/GuidedTour";

export default function TemplateGallery() {
  const [templates, setTemplates] = useState<Template[]>(fallbackTemplates);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [favCount, setFavCount] = useState(0);
  const [sortBy, setSortBy] = useState<"rating" | "price">("rating");
  const [showWelcome, setShowWelcome] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadTemplates();
    updateCartCount();
    updateFavCount();
    window.addEventListener("cartUpdated", updateCartCount);
    window.addEventListener("favoritesUpdated", updateFavCount);

    const hasVisited = localStorage.getItem("hasVisited");
    if (!hasVisited) {
      setShowWelcome(true);
    }

    return () => {
      window.removeEventListener("cartUpdated", updateCartCount);
      window.removeEventListener("favoritesUpdated", updateFavCount);
    };
  }, []);

  const loadTemplates = async () => {
    try {
      const data = await api.getTemplates();
      if (data.length > 0) {
        setTemplates(data);
      }
    } catch (error) {
      console.error('Failed to load templates from API, using fallback:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    setCartCount(cart.length);
  };

  const updateFavCount = () => {
    const favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
    setFavCount(favorites.length);
  };

  const categories = [
    "All",
    ...Array.from(new Set(templates.map((t) => t.category))),
  ];
  const filteredTemplates = templates
    .filter(
      (t) => selectedCategory === "All" || t.category === selectedCategory
    )
    .filter(
      (t) =>
        searchQuery === "" ||
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) =>
      sortBy === "rating" ? b.rating - a.rating : a.price - b.price
    );

  const handleSelectTemplate = (template: Template) => {
    setPreviewTemplate(null);
    navigate("/subdomain", { state: { template } });
  };

  const handleWelcomeClose = () => {
    localStorage.setItem("hasVisited", "true");
    setShowWelcome(false);
  };

  const handleStartTour = () => {
    localStorage.setItem("hasVisited", "true");
    setShowWelcome(false);
    setShowTour(true);
  };

  const handleTourComplete = () => {
    setShowTour(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Templates Space </h1>
            <p className="text-gray-600 text-lg">
              Select a template to start building your website
            </p>
          </div>
          <div className="flex gap-3">
            <button
              id="dashboard"
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-2 bg-gray-100 text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-200"
            >
              <LayoutDashboard size={20} />
              Dashboard
            </button>
            <button
              id="favorites"
              onClick={() => navigate("/favorites")}
              className="relative flex items-center gap-2 bg-gray-100 text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-200"
            >
              <Heart size={20} />
              Favorites
              {favCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center">
                  {favCount}
                </span>
              )}
            </button>
            <button
              id="cart"
              onClick={() => navigate("/cart")}
              className="relative flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              <ShoppingCart size={20} />
              Cart
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="max-w-xl mx-auto mb-8" id="search">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex justify-between items-center mb-8">
          <div className="flex gap-2 overflow-x-auto pb-2" id="categories">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <select
            id="sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "rating" | "price")}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="rating">Sort by Rating</option>
            <option value="price">Sort by Price</option>
          </select>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading templates...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onSelect={handleSelectTemplate}
                onPreview={setPreviewTemplate}
                searchQuery={searchQuery}
              />
            ))}
          </div>
        )}
      </div>

      <PreviewModal
        template={previewTemplate}
        onClose={() => setPreviewTemplate(null)}
        onSelect={handleSelectTemplate}
      />

      {showWelcome && (
        <WelcomeModal
          onClose={handleWelcomeClose}
          onStartTour={handleStartTour}
        />
      )}

      {showTour && <GuidedTour onComplete={handleTourComplete} />}
    </div>
  );
}
