import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle, Loader, ExternalLink } from 'lucide-react';
import type { User, Template } from '../types';
import { api } from '../services/api';

export default function DeploymentPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, template } = location.state as { user: User; template: Template };
  const [status, setStatus] = useState<'deploying' | 'success' | 'failed'>('deploying');
  const [deploymentData, setDeploymentData] = useState<User | null>(null);

  useEffect(() => {
    if (!user || !template) {
      navigate('/');
      return;
    }

    const deploy = async () => {
      try {
        await api.deployToVercel(user.id, template.id);
        
        // Simulate deployment process
        setTimeout(() => {
          const mockData: User = {
            ...user,
            wagtailUrl: `https://cms-${user.id}.example.com`,
            wagtailUsername: user.email,
            wagtailPassword: 'temp-' + Math.random().toString(36).slice(2),
            vercelUrl: `https://${template.id}-${user.id}.vercel.app`
          };
          setDeploymentData(mockData);
          setStatus('success');
        }, 3000);
      } catch (err) {
        setStatus('failed');
      }
    };

    deploy();
  }, [user, template, navigate]);

  if (status === 'deploying') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="animate-spin mx-auto mb-4 text-blue-600" size={48} />
          <h2 className="text-2xl font-bold mb-2">Deploying Your Website</h2>
          <p className="text-gray-600">Setting up Wagtail CMS and deploying to Vercel...</p>
        </div>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="text-red-600 mb-4">❌</div>
          <h2 className="text-2xl font-bold mb-2">Deployment Failed</h2>
          <p className="text-gray-600 mb-6">Something went wrong. Please try again.</p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Back to Templates
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <CheckCircle className="mx-auto text-green-600 mb-4" size={64} />
            <h1 className="text-3xl font-bold mb-2">🎉 Your Website is Live!</h1>
            <p className="text-gray-600">Your site has been successfully deployed</p>
          </div>

          <div className="space-y-6">
            <div className="border rounded-lg p-6">
              <h3 className="font-semibold mb-4 text-lg">🌐 Your Website</h3>
              <a
                href={deploymentData?.vercelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-blue-600 hover:underline"
              >
                {deploymentData?.vercelUrl}
                <ExternalLink size={16} />
              </a>
            </div>

            <div className="border rounded-lg p-6 bg-blue-50">
              <h3 className="font-semibold mb-4 text-lg">🔐 Wagtail CMS Credentials</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-600">CMS URL</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={deploymentData?.wagtailUrl}
                      readOnly
                      className="flex-1 px-3 py-2 bg-white border rounded"
                    />
                    <a
                      href={deploymentData?.wagtailUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      <ExternalLink size={18} />
                    </a>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Username</label>
                  <input
                    type="text"
                    value={deploymentData?.wagtailUsername}
                    readOnly
                    className="w-full px-3 py-2 bg-white border rounded"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-600">Password</label>
                  <input
                    type="text"
                    value={deploymentData?.wagtailPassword}
                    readOnly
                    className="w-full px-3 py-2 bg-white border rounded"
                  />
                </div>
                <p className="text-sm text-gray-600">
                  ⚠️ Save these credentials securely. You'll need them to manage your website content.
                </p>
              </div>
            </div>

            <div className="border rounded-lg p-6">
              <h3 className="font-semibold mb-3 text-lg">🎯 Next Steps</h3>
              <ul className="space-y-2 text-gray-700">
                <li>✓ Login to Wagtail CMS to customize your content</li>
                <li>✓ Your site is deployed on Vercel with free hosting</li>
                <li>✓ Want a custom domain? Click below to set it up</li>
              </ul>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  const existingPurchases = JSON.parse(localStorage.getItem('purchases') || '[]');
                  const purchase = {
                    id: `${deploymentData?.id}_${template.id}`,
                    templateId: template.id,
                    template: template,
                    purchasedAt: new Date().toISOString(),
                    wagtailUrl: deploymentData?.wagtailUrl,
                    vercelUrl: deploymentData?.vercelUrl
                  };
                  const isDuplicate = existingPurchases.some((p: any) => p.id === purchase.id);
                  if (!isDuplicate) {
                    existingPurchases.push(purchase);
                    localStorage.setItem('purchases', JSON.stringify(existingPurchases));
                  }
                  localStorage.setItem('currentUser', JSON.stringify({ id: deploymentData?.id, email: deploymentData?.email }));
                  navigate('/domain', { state: { user: deploymentData } });
                }}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Setup Custom Domain
              </button>
              <button
                onClick={() => {
                  const existingPurchases = JSON.parse(localStorage.getItem('purchases') || '[]');
                  const purchase = {
                    id: `${deploymentData?.id}_${template.id}`,
                    templateId: template.id,
                    template: template,
                    purchasedAt: new Date().toISOString(),
                    wagtailUrl: deploymentData?.wagtailUrl,
                    vercelUrl: deploymentData?.vercelUrl
                  };
                  const isDuplicate = existingPurchases.some((p: any) => p.id === purchase.id);
                  if (!isDuplicate) {
                    existingPurchases.push(purchase);
                    localStorage.setItem('purchases', JSON.stringify(existingPurchases));
                  }
                  localStorage.setItem('currentUser', JSON.stringify({ id: deploymentData?.id, email: deploymentData?.email }));
                  navigate('/dashboard');
                }}
                className="flex-1 bg-gray-600 text-white py-3 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
