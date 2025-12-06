import { useParams, useNavigate } from 'react-router-dom';
import { templates as fallbackTemplates } from '../data/templates';
import { api } from '../services/api';
import { ArrowLeft, ExternalLink, ShoppingCart, Eye, Check } from 'lucide-react';
import StarRating from '../components/StarRating';
import { useState, useEffect } from 'react';
import type { Template } from '../types';

export default function TemplateDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    loadTemplate();
  }, [id]);

  const loadTemplate = async () => {
    if (!id) return;
    try {
      const data = await api.getTemplateBySlug(id);
      if (data) {
        setTemplate(data);
      } else {
        setTemplate(fallbackTemplates.find(t => t.id === id) || null);
      }
    } catch (error) {
      console.error('Failed to load template:', error);
      setTemplate(fallbackTemplates.find(t => t.id === id) || null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading template...</p>
        </div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Template Not Found</h1>
          <button onClick={() => navigate('/')} className="text-blue-600 hover:underline">
            Back to Gallery
          </button>
        </div>
      </div>
    );
  }

  const purchases = JSON.parse(localStorage.getItem('purchases') || '[]');
  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  const purchased = purchases.some((p: any) => p.templateId === template.id);
  const inCart = cart.some((item: any) => item.template.id === template.id);

  const addToCart = () => {
    if (inCart) {
      navigate('/cart');
      return;
    }
    const updatedCart = [...cart, { template, addedAt: new Date().toISOString() }];
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    window.dispatchEvent(new Event('cartUpdated'));
    navigate('/cart');
  };

  const handleUseTemplate = () => {
    if (purchased) {
      localStorage.setItem('highlightTemplate', template.id);
      navigate('/dashboard');
    } else {
      addToCart();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft size={20} />
          Back to Gallery
        </button>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="relative">
            <img
              src={template.thumbnail}
              alt={template.name}
              className="w-full h-96 object-cover"
            />
            {purchased && (
              <div className="absolute top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg font-semibold">
                ✓ Purchased
              </div>
            )}
          </div>

          <div className="p-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-4xl font-bold mb-2">{template.name}</h1>
                <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded text-sm">
                  {template.category}
                </span>
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold text-blue-600 mb-2">${template.price}</div>
                <StarRating rating={template.rating} totalRatings={template.totalRatings} />
              </div>
            </div>

            <p className="text-gray-700 text-lg mb-6">{template.description}</p>

            {template.features && template.features.length > 0 && (
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-4">Features:</h2>
                <div className="space-y-4">
                  {template.features.map((feature, idx) => (
                    <div key={idx}>
                      <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {feature.items.map((item, i) => (
                          <div key={i} className="flex items-start gap-2">
                            <Check size={18} className="text-green-600 flex-shrink-0 mt-0.5" />
                            <span className="text-sm">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {template.previewUrl && (
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Live Preview:</p>
                    <a
                      href={template.previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline flex items-center gap-1"
                    >
                      {template.previewUrl}
                      <ExternalLink size={16} />
                    </a>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-4 mb-8">
              {template.previewUrl && (
                <a
                  href={template.previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-gray-100 text-gray-900 py-3 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                >
                  <ExternalLink size={20} />
                  Open Live Preview
                </a>
              )}
              <button
                onClick={handleUseTemplate}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                {purchased ? (
                  'View in Dashboard'
                ) : inCart ? (
                  'View in Cart'
                ) : (
                  <>
                    <ShoppingCart size={20} />
                    Choose This Template
                  </>
                )}
              </button>
            </div>

            <hr className="my-8" />

            {template.blogContent && (
              <div className="max-w-none">
                <h2 className="text-2xl font-bold mb-6">📖 About This Template</h2>
                <div className="bg-white rounded-lg space-y-4">
                  {template.blogContent.split('\n').map((line, idx) => {
                    const trimmed = line.trim();
                    
                    if (trimmed.startsWith('http') && (trimmed.includes('.jpg') || trimmed.includes('.png') || trimmed.includes('.jpeg'))) {
                      return <img key={idx} src={trimmed} alt="" className="w-full rounded-lg my-6 shadow-md" />;
                    }
                    
                    if (trimmed.startsWith('Tags:')) {
                      const tags = trimmed.slice(5).split('#').filter(t => t.trim());
                      return (
                        <div key={idx} className="flex flex-wrap gap-2 my-4">
                          {tags.map((tag, i) => (
                            <span key={i} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                              #{tag.trim()}
                            </span>
                          ))}
                        </div>
                      );
                    }
                    
                    if (trimmed.startsWith('http')) {
                      return (
                        <a key={idx} href={trimmed} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-600 underline hover:text-blue-800 my-3">
                          <ExternalLink size={16} />
                          {trimmed}
                        </a>
                      );
                    }
                    
                    if (trimmed.startsWith('📄') || trimmed.startsWith('🚀') || trimmed.startsWith('🔮') || trimmed.startsWith('🛠️') || trimmed.startsWith('💭') || trimmed.startsWith('📱')) {
                      return <h2 key={idx} className="text-2xl font-bold text-black mt-8 mb-4">{trimmed}</h2>;
                    }
                    
                    if (/^\d+\./.test(trimmed)) {
                      return <h3 key={idx} className="text-xl font-bold text-black mt-6 mb-3">{trimmed}</h3>;
                    }
                    
                    if (trimmed.startsWith('*') && trimmed.endsWith('*')) {
                      return <p key={idx} className="text-sm text-gray-500 italic my-2">{trimmed.slice(1, -1)}</p>;
                    }
                    
                    if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
                      return (
                        <blockquote key={idx} className="border-l-4 border-gray-300 bg-gray-50 pl-6 pr-4 py-4 italic my-6 text-gray-800 text-lg">
                          {trimmed.slice(1, -1)}
                        </blockquote>
                      );
                    }
                    
                    if (trimmed.startsWith('- ')) {
                      return <p key={idx} className="text-gray-600 ml-4 my-1">{trimmed}</p>;
                    }
                    
                    if (trimmed.startsWith('Before Signmary:') || trimmed.startsWith('After Signmary:')) {
                      return <h4 key={idx} className="font-bold text-lg text-black mt-4 mb-2">{trimmed}</h4>;
                    }
                    
                    if (trimmed.startsWith('Case Study:')) {
                      return <h3 key={idx} className="text-xl font-bold text-black bg-yellow-50 px-4 py-2 rounded mt-6 mb-3">{trimmed}</h3>;
                    }
                    
                    if (trimmed.startsWith('About the Author:')) {
                      return <h3 key={idx} className="text-lg font-bold text-black mt-8 mb-2 border-t pt-6">{trimmed}</h3>;
                    }
                    
                    if (trimmed.startsWith('👉')) {
                      const url = trimmed.split(' ')[1];
                      return (
                        <div key={idx} className="my-4">
                          <span className="mr-2">👉</span>
                          <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-blue-600 underline hover:text-blue-800 font-medium">
                            <ExternalLink size={16} />
                            {url}
                          </a>
                        </div>
                      );
                    }
                    
                    if (trimmed.startsWith('📧') || trimmed.startsWith('📚') || trimmed.startsWith('🎥') || trimmed.startsWith('📞')) {
                      return <p key={idx} className="text-gray-700 my-2 font-medium">{trimmed}</p>;
                    }
                    
                    if (trimmed === '') {
                      return <div key={idx} className="h-3" />;
                    }
                    
                    return <p key={idx} className="text-gray-700 leading-relaxed my-2">{trimmed}</p>;
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-6xl h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-xl font-semibold">Preview: {template.name}</h3>
              <button
                onClick={() => setShowPreview(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            {template.previewUrl ? (
              <iframe
                src={template.previewUrl}
                className="flex-1 w-full"
                title={`Preview of ${template.name}`}
              />
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <p className="text-lg mb-2">Preview not available</p>
                  <p className="text-sm">This template doesn't have a live preview URL</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
