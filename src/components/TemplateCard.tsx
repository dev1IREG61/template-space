import type { Template } from '../types';
import { Eye, ShoppingCart, Heart, ArrowRight } from 'lucide-react';
import StarRating from './StarRating';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Props {
  template: Template;
  onSelect: (template: Template) => void;
  onPreview: (template: Template) => void;
  searchQuery: string;
}

const highlightText = (text: string, query: string) => {
  if (!query) return text;
  const parts = text.split(new RegExp(`(${query})`, 'gi'));
  return parts.map((part, i) => 
    part.toLowerCase() === query.toLowerCase() 
      ? <mark key={i} className="bg-yellow-300">{part}</mark>
      : part
  );
};

export default function TemplateCard({ template, onSelect, onPreview, searchQuery }: Props) {
  const navigate = useNavigate();
  const purchases = JSON.parse(localStorage.getItem('purchases') || '[]');
  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  const purchased = purchases.some((p: any) => p.templateId === template.id);
  const inCart = cart.some((item: any) => item.template.id === template.id);
  const [isFavorite, setIsFavorite] = useState(() => {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    return favorites.some((f: any) => f.id === template.id);
  });

  const addToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (inCart) {
      window.location.href = '/cart';
      return;
    }
    const updatedCart = [...cart, { template, addedAt: new Date().toISOString() }];
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const handleSelect = () => {
    if (purchased) {
      localStorage.setItem('highlightTemplate', template.id);
      window.location.href = '/dashboard';
      return;
    }
    onSelect(template);
  };

  const toggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    if (isFavorite) {
      const updated = favorites.filter((f: any) => f.id !== template.id);
      localStorage.setItem('favorites', JSON.stringify(updated));
      setIsFavorite(false);
    } else {
      favorites.push(template);
      localStorage.setItem('favorites', JSON.stringify(favorites));
      setIsFavorite(true);
    }
    window.dispatchEvent(new Event('favoritesUpdated'));
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
      <div className="relative group">
        <img 
          src={template.thumbnail} 
          alt={template.name}
          className="w-full h-48 object-cover"
        />
        <button
          onClick={toggleFavorite}
          className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:scale-110 transition-transform z-10"
        >
          <Heart size={20} className={isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400'} />
        </button>
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex items-center justify-center pointer-events-none">
          <button
            onClick={() => onPreview(template)}
            className="opacity-0 group-hover:opacity-100 bg-white text-gray-900 px-4 py-2 rounded-lg flex items-center gap-2 transition-opacity pointer-events-auto"
          >
            <Eye size={18} />
            Preview
          </button>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold">{highlightText(template.name, searchQuery)}</h3>
          <div className="flex gap-2">
            {purchased && (
              <span className="text-xs bg-red-500 text-white px-2 py-1 rounded font-semibold">
                Bought
              </span>
            )}
            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
              {template.category}
            </span>
          </div>
        </div>
        <StarRating rating={template.rating} totalRatings={template.totalRatings} />
        <p className="text-gray-600 text-sm my-2">{highlightText(template.description, searchQuery)}</p>
        <div className="flex items-center justify-between mb-3">
          <span className="text-2xl font-bold text-blue-600">${template.price}</span>
        </div>
        <div className="flex gap-2">
          {!purchased && !inCart && (
            <button
              onClick={addToCart}
              className="bg-gray-100 text-gray-900 p-2 rounded-lg hover:bg-gray-200 transition-colors"
              title="Add to Cart"
            >
              <ShoppingCart size={18} />
            </button>
          )}
          {!purchased && inCart && (
            <button
              onClick={addToCart}
              className="flex-1 bg-gray-600 text-white py-2 rounded-lg hover:bg-gray-700 transition-colors"
            >
              View in Cart
            </button>
          )}
          <button
            onClick={handleSelect}
            className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            {purchased ? 'View in Dashboard' : 'Use Template'}
          </button>
        </div>
        <button
          onClick={() => navigate(`/templates/${template.id}`)}
          className="w-full mt-2 text-blue-600 hover:text-blue-700 text-sm flex items-center justify-center gap-1 py-1"
        >
          Learn More <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
