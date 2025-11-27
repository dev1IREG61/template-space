import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ArrowLeft, Eye, Trash2, Search } from 'lucide-react';
import type { Template } from '../types';
import PreviewModal from '../components/PreviewModal';
import StarRating from '../components/StarRating';

const highlightText = (text: string, query: string) => {
  if (!query) return text;
  const parts = text.split(new RegExp(`(${query})`, 'gi'));
  return parts.map((part, i) => 
    part.toLowerCase() === query.toLowerCase() 
      ? <mark key={i} className="bg-yellow-300">{part}</mark>
      : part
  );
};

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<Template[]>([]);
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadFavorites();
    window.addEventListener('favoritesUpdated', loadFavorites);
    return () => window.removeEventListener('favoritesUpdated', loadFavorites);
  }, []);

  const loadFavorites = () => {
    const favData = JSON.parse(localStorage.getItem('favorites') || '[]');
    setFavorites(favData);
  };

  const removeFavorite = (templateId: string) => {
    const updated = favorites.filter(f => f.id !== templateId);
    localStorage.setItem('favorites', JSON.stringify(updated));
    setFavorites(updated);
    window.dispatchEvent(new Event('favoritesUpdated'));
  };

  const handleAction = (template: Template) => {
    const purchases = JSON.parse(localStorage.getItem('purchases') || '[]');
    const purchased = purchases.some((p: any) => p.templateId === template.id);
    
    if (purchased) {
      localStorage.setItem('highlightTemplate', template.id);
      navigate('/dashboard');
    } else {
      navigate('/auth', { state: { template } });
    }
  };

  const filteredFavorites = favorites.filter(fav => 
    searchQuery === '' ||
    fav.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    fav.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const purchases = JSON.parse(localStorage.getItem('purchases') || '[]');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft size={20} />
            Back
          </button>
          <h1 className="text-3xl font-bold">My Favorites</h1>
        </div>

        {favorites.length > 0 && (
          <div className="max-w-xl mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search favorites..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        )}

        {filteredFavorites.length === 0 && favorites.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center">
            <Heart size={64} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600 mb-4">No favorites yet</p>
            <button
              onClick={() => navigate('/')}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Browse Templates
            </button>
          </div>
        ) : filteredFavorites.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center">
            <p className="text-gray-600">No favorites match your search</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFavorites.map(template => {
              const purchased = purchases.some((p: any) => p.templateId === template.id);
              return (
                <div key={template.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                  <img src={template.thumbnail} alt={template.name} className="w-full h-48 object-cover" />
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold">{highlightText(template.name, searchQuery)}</h3>
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {highlightText(template.category, searchQuery)}
                      </span>
                    </div>
                    <StarRating rating={template.rating} totalRatings={template.totalRatings} />
                    <p className="text-gray-600 text-sm my-2">{template.description}</p>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-2xl font-bold text-blue-600">${template.price}</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setPreviewTemplate(template)}
                        className="bg-gray-100 text-gray-900 p-2 rounded-lg hover:bg-gray-200"
                        title="Preview"
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        onClick={() => removeFavorite(template.id)}
                        className="bg-gray-100 text-red-500 p-2 rounded-lg hover:bg-gray-200"
                        title="Remove"
                      >
                        <Trash2 size={18} />
                      </button>
                      <button
                        onClick={() => handleAction(template)}
                        className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                      >
                        {purchased ? 'View in Dashboard' : 'Proceed to Checkout'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <PreviewModal
        template={previewTemplate}
        onClose={() => setPreviewTemplate(null)}
        onSelect={(template) => {
          setPreviewTemplate(null);
          handleAction(template);
        }}
      />
    </div>
  );
}
