import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, Settings, Star, Key, Globe, Copy, Check, Search } from 'lucide-react';
import type { Purchase } from '../types';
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

export default function DashboardPage() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);
  const [userRating, setUserRating] = useState(0);
  const [showCredentials, setShowCredentials] = useState<string | null>(null);
  const [showDomain, setShowDomain] = useState<string | null>(null);
  const [customDomain, setCustomDomain] = useState('');
  const [copied, setCopied] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const userPurchases = JSON.parse(localStorage.getItem('purchases') || '[]');
    const uniquePurchases = userPurchases.filter((purchase: Purchase, index: number, self: Purchase[]) => 
      index === self.findIndex((p) => p.templateId === purchase.templateId)
    );
    setPurchases(uniquePurchases);
    if (uniquePurchases.length !== userPurchases.length) {
      localStorage.setItem('purchases', JSON.stringify(uniquePurchases));
    }

    const highlightId = localStorage.getItem('highlightTemplate');
    if (highlightId) {
      setTimeout(() => {
        const element = document.getElementById(`purchase-${highlightId}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          element.classList.add('ring-4', 'ring-blue-500', 'ring-offset-2');
          setTimeout(() => element.classList.remove('ring-4', 'ring-blue-500', 'ring-offset-2'), 2000);
        }
      }, 100);
      localStorage.removeItem('highlightTemplate');
    }
  }, []);

  const submitRating = () => {
    if (!selectedPurchase || userRating === 0) return;
    
    const ratings = JSON.parse(localStorage.getItem('ratings') || '{}');
    ratings[selectedPurchase.templateId] = userRating;
    localStorage.setItem('ratings', JSON.stringify(ratings));
    
    alert('Rating submitted successfully!');
    setSelectedPurchase(null);
    setUserRating(0);
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopied(field);
    setTimeout(() => setCopied(''), 2000);
  };

  const setupDomain = (purchaseId: string) => {
    if (!customDomain) return;
    alert(`Domain ${customDomain} configured! Update DNS records as shown.`);
    setShowDomain(null);
    setCustomDomain('');
  };

  const filteredPurchases = purchases.filter(purchase => 
    searchQuery === '' ||
    purchase.template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    purchase.template.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">My Dashboard</h1>
          {purchases.length > 0 && (
            <button
              onClick={() => navigate('/')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Browse Templates
            </button>
          )}
        </div>

        {purchases.length > 0 && (
          <div className="max-w-xl mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search your templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        )}

        {filteredPurchases.length === 0 && purchases.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center">
            <p className="text-xl text-gray-600 mb-2">You have no deployed templates yet</p>
            <p className="text-gray-500 mb-6">Start by choosing a template and deploying your first website</p>
            <button
              onClick={() => navigate('/')}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Browse Templates
            </button>
          </div>
        ) : filteredPurchases.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center">
            <p className="text-gray-600">No templates match your search</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredPurchases.map(purchase => (
              <div key={purchase.id} id={`purchase-${purchase.templateId}`} className="bg-white rounded-lg shadow-md p-6 transition-all">
                <div className="flex gap-6">
                  <img
                    src={purchase.template.thumbnail}
                    alt={purchase.template.name}
                    className="w-48 h-32 object-cover rounded"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-xl font-semibold">{highlightText(purchase.template.name, searchQuery)}</h3>
                        <p className="text-gray-600">{highlightText(purchase.template.category, searchQuery)}</p>
                      </div>
                      <button
                        onClick={() => setSelectedPurchase(purchase)}
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                      >
                        <Star size={18} />
                        Rate
                      </button>
                    </div>
                    <StarRating rating={purchase.template.rating} totalRatings={purchase.template.totalRatings} />
                    <p className="text-sm text-gray-500 mt-2">
                      Purchased: {new Date(purchase.purchasedAt).toLocaleDateString()}
                    </p>
                    <div className="flex flex-wrap gap-3 mt-4">
                      {purchase.wagtailUrl && (
                        <a
                          href={purchase.wagtailUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                        >
                          <Settings size={18} />
                          Wagtail Admin
                        </a>
                      )}
                      {purchase.vercelUrl && (
                        <a
                          href={purchase.vercelUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                        >
                          <ExternalLink size={18} />
                          Live Site
                        </a>
                      )}
                      <button
                        onClick={() => setShowCredentials(showCredentials === purchase.id ? null : purchase.id)}
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                      >
                        <Key size={18} />
                        Credentials
                      </button>
                      <button
                        onClick={() => setShowDomain(showDomain === purchase.id ? null : purchase.id)}
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                      >
                        <Globe size={18} />
                        Custom Domain
                      </button>
                    </div>

                    {showCredentials === purchase.id && (
                      <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-2">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-sm text-gray-600">Wagtail URL</p>
                            <p className="font-mono text-sm">{purchase.wagtailUrl}</p>
                          </div>
                          <button onClick={() => copyToClipboard(purchase.wagtailUrl || '', 'url')} className="text-blue-600">
                            {copied === 'url' ? <Check size={16} /> : <Copy size={16} />}
                          </button>
                        </div>
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-sm text-gray-600">Username</p>
                            <p className="font-mono text-sm">admin_{purchase.id.split('_')[1]}</p>
                          </div>
                          <button onClick={() => copyToClipboard(`admin_${purchase.id.split('_')[1]}`, 'user')} className="text-blue-600">
                            {copied === 'user' ? <Check size={16} /> : <Copy size={16} />}
                          </button>
                        </div>
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-sm text-gray-600">Password</p>
                            <p className="font-mono text-sm">temp_pass_{purchase.id.split('_')[1]}</p>
                          </div>
                          <button onClick={() => copyToClipboard(`temp_pass_${purchase.id.split('_')[1]}`, 'pass')} className="text-blue-600">
                            {copied === 'pass' ? <Check size={16} /> : <Copy size={16} />}
                          </button>
                        </div>
                      </div>
                    )}

                    {showDomain === purchase.id && (
                      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-3">Add your custom domain</p>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={customDomain}
                            onChange={(e) => setCustomDomain(e.target.value)}
                            placeholder="yourdomain.com"
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                          />
                          <button
                            onClick={() => setupDomain(purchase.id)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                          >
                            Setup
                          </button>
                        </div>
                        <div className="mt-3 text-xs text-gray-500">
                          <p className="font-semibold mb-1">DNS Configuration:</p>
                          <p>A Record: @ → 76.76.21.21</p>
                          <p>CNAME: www → {purchase.vercelUrl?.replace('https://', '')}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedPurchase && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-semibold mb-4">Rate {selectedPurchase.template.name}</h3>
            <div className="flex justify-center mb-6">
              <StarRating
                rating={userRating}
                size={32}
                interactive
                onRate={setUserRating}
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setSelectedPurchase(null);
                  setUserRating(0);
                }}
                className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={submitRating}
                disabled={userRating === 0}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
