import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { Template, CartItem } from '../types';
import { api } from '../services/api';

export default function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const template = location.state?.template as Template;
  const cart = location.state?.cart as CartItem[];
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!template && !cart) {
    navigate('/');
    return null;
  }

  const items = cart || (template ? [{ template, addedAt: new Date().toISOString() }] : []);
  const total = items.reduce((sum, item) => sum + item.template.price, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (template && !cart) {
        // Original flow - single template
        const user = await api.createUser(email, template.id);
        navigate('/deploy', { state: { user, template } });
      } else {
        // Cart flow - multiple templates
        const purchases = [];
        for (const item of items) {
          const user = await api.createUser(email, item.template.id);
          purchases.push({
            id: `${user.id}_${item.template.id}`,
            templateId: item.template.id,
            template: item.template,
            purchasedAt: new Date().toISOString(),
            wagtailUrl: user.wagtailUrl,
            vercelUrl: user.vercelUrl
          });
        }
        
        const existingPurchases = JSON.parse(localStorage.getItem('purchases') || '[]');
        localStorage.setItem('purchases', JSON.stringify([...existingPurchases, ...purchases]));
        localStorage.setItem('currentUser', JSON.stringify({ id: purchases[0].id.split('_')[0], email }));
        localStorage.removeItem('cart');
        window.dispatchEvent(new Event('cartUpdated'));
        
        navigate('/dashboard');
      }
    } catch (err) {
      setError('Failed to complete purchase. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Complete Your Purchase</h1>
            <p className="text-gray-600">Enter your email to get started</p>
          </div>

          <div className="mb-6 space-y-3">
            {items.map(item => (
              <div key={item.template.id} className="p-4 bg-blue-50 rounded-lg flex gap-3">
                <img 
                  src={item.template.thumbnail} 
                  alt={item.template.name}
                  className="w-20 h-20 object-cover rounded"
                />
                <div className="flex-1">
                  <h3 className="font-semibold">{item.template.name}</h3>
                  <p className="text-sm text-gray-600">{item.template.category}</p>
                  <p className="text-lg font-bold text-blue-600">${item.template.price}</p>
                </div>
              </div>
            ))}
            <div className="flex justify-between items-center p-4 bg-gray-100 rounded-lg">
              <span className="font-semibold">Total:</span>
              <span className="text-2xl font-bold text-blue-600">${total}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="you@example.com"
              />
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
            >
              {loading ? 'Creating Account...' : 'Continue'}
            </button>
          </form>

          <p className="text-xs text-gray-500 text-center mt-6">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}
