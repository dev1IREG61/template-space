import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Globe, CheckCircle } from 'lucide-react';
import type { User } from '../types';
import { api } from '../services/api';

export default function DomainPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = location.state?.user as User;
  const [domain, setDomain] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!user) {
    navigate('/');
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.setupCustomDomain(user.id, domain);
      setSuccess(true);
    } catch (err) {
      setError('Failed to setup domain. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-2xl w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <CheckCircle className="mx-auto text-green-600 mb-4" size={64} />
          <h1 className="text-3xl font-bold mb-4">Domain Setup Initiated!</h1>
          <p className="text-gray-600 mb-6">
            Your custom domain <strong>{domain}</strong> is being configured.
            You'll receive an email with DNS configuration instructions.
          </p>
          <div className="bg-blue-50 p-4 rounded-lg mb-6 text-left">
            <h3 className="font-semibold mb-2">Next Steps:</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
              <li>Check your email for DNS records</li>
              <li>Add the records to your domain provider</li>
              <li>Wait 24-48 hours for propagation</li>
              <li>Your site will be live on your custom domain</li>
            </ol>
          </div>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700"
            >
              Go to Dashboard
            </button>
            <button
              onClick={() => navigate('/')}
              className="bg-gray-600 text-white px-8 py-3 rounded-lg hover:bg-gray-700"
            >
              Browse Templates
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <Globe className="mx-auto text-blue-600 mb-4" size={48} />
            <h1 className="text-3xl font-bold mb-2">Setup Custom Domain</h1>
            <p className="text-gray-600">Connect your own domain to your website</p>
          </div>

          <div className="mb-8 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold mb-2">Current URL</h3>
            <p className="text-blue-600">{user.vercelUrl}</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">
                Your Custom Domain
              </label>
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="example.com"
                required
                pattern="^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?\.[a-zA-Z]{2,}$"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-sm text-gray-500 mt-2">
                Enter your domain without http:// or www
              </p>
            </div>

            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h4 className="font-semibold text-sm mb-2">📋 Requirements:</h4>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• You must own the domain</li>
                <li>• Access to domain DNS settings required</li>
                <li>• Domain propagation takes 24-48 hours</li>
              </ul>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="flex-1 border border-gray-300 py-3 rounded-lg hover:bg-gray-50"
              >
                Skip for Now
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
              >
                {loading ? 'Setting Up...' : 'Setup Domain'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
