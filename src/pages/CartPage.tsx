import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowLeft, Eye, Search } from 'lucide-react';
import type { CartItem, Template } from '../types';
import PreviewModal from '../components/PreviewModal';

const highlightText = (text: string, query: string) => {
  if (!query) return text;
  const parts = text.split(new RegExp(`(${query})`, 'gi'));
  return parts.map((part, i) => 
    part.toLowerCase() === query.toLowerCase() 
      ? <mark key={i} className="bg-yellow-300">{part}</mark>
      : part
  );
};

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadCart();
    window.addEventListener('cartUpdated', loadCart);
    return () => window.removeEventListener('cartUpdated', loadCart);
  }, []);

  const loadCart = () => {
    const cartData = JSON.parse(localStorage.getItem('cart') || '[]');
    const purchases = JSON.parse(localStorage.getItem('purchases') || '[]');
    const filteredCart = cartData.filter((item: CartItem) => 
      !purchases.some((p: any) => p.templateId === item.template.id)
    );
    if (filteredCart.length !== cartData.length) {
      localStorage.setItem('cart', JSON.stringify(filteredCart));
      window.dispatchEvent(new Event('cartUpdated'));
    }
    setCart(filteredCart);
  };

  const removeFromCart = (templateId: string) => {
    const updated = cart.filter(item => item.template.id !== templateId);
    localStorage.setItem('cart', JSON.stringify(updated));
    setCart(updated);
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const checkout = (item?: CartItem) => {
    if (item) {
      navigate('/subdomain', { state: { template: item.template } });
    } else if (cart.length > 0) {
      // For multiple items, deploy first one
      navigate('/subdomain', { state: { template: cart[0].template } });
    }
  };

  const filteredCart = cart.filter(item => 
    searchQuery === '' ||
    item.template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.template.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const total = filteredCart.reduce((sum, item) => sum + item.template.price, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft size={20} />
            Back
          </button>
          <h1 className="text-3xl font-bold">Shopping Cart</h1>
        </div>

        {cart.length > 0 && (
          <div className="max-w-xl mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search cart items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        )}

        {filteredCart.length === 0 && cart.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center">
            <ShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600 mb-4">Your cart is empty</p>
            <button
              onClick={() => navigate('/')}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Browse Templates
            </button>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-lg shadow-md mb-6">
              {filteredCart.map(item => (
                <div key={item.template.id} className="p-4 border-b last:border-b-0">
                  <div className="flex items-center gap-4 mb-3">
                    <img src={item.template.thumbnail} alt={item.template.name} className="w-24 h-24 object-cover rounded" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{highlightText(item.template.name, searchQuery)}</h3>
                      <p className="text-gray-600 text-sm">{highlightText(item.template.category, searchQuery)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-blue-600">${item.template.price}</p>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.template.id)}
                      className="text-red-500 hover:text-red-700 p-2"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPreviewTemplate(item.template)}
                      className="flex-1 flex items-center justify-center gap-2 bg-gray-100 text-gray-900 py-2 rounded-lg hover:bg-gray-200"
                    >
                      <Eye size={18} />
                      Preview
                    </button>
                    <button
                      onClick={() => checkout(item)}
                      className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                    >
                      Checkout This
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-semibold">Total:</span>
                <span className="text-2xl font-bold text-blue-600">${total}</span>
              </div>
              <button
                onClick={checkout}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>

      <PreviewModal
        template={previewTemplate}
        onClose={() => setPreviewTemplate(null)}
        onSelect={(template) => {
          setPreviewTemplate(null);
          checkout({ template, addedAt: new Date().toISOString() });
        }}
      />
    </div>
  );
}
