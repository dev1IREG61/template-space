import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle, Loader, ExternalLink, AlertCircle, Check } from 'lucide-react';
import type { Template } from '../types';

export default function DeploymentPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { deploymentData, template } = location.state as { deploymentData: any; template: Template };
  const [status, setStatus] = useState<'deploying' | 'live' | 'failed'>('deploying');
  const [currentStage, setCurrentStage] = useState('Initializing deployment...');
  const [completedStages, setCompletedStages] = useState<string[]>([]);

  useEffect(() => {
    if (!deploymentData || !template) {
      navigate('/');
      return;
    }

    if (deploymentData.status === 'active') {
      setStatus('live');
    } else if (deploymentData.status === 'failed') {
      setStatus('failed');
    } else {
      const stages = [
        { text: 'Creating subdomain DNS record', duration: 1500 },
        { text: 'Configuring Apache web server', duration: 2000 },
        { text: 'Waiting for DNS propagation', duration: 2500 },
        { text: 'Installing SSL certificate', duration: 2000 },
        { text: 'Creating Wagtail CMS site', duration: 1500 },
        { text: 'Finalizing deployment', duration: 1000 }
      ];

      let currentIndex = 0;
      const runStage = () => {
        if (currentIndex < stages.length) {
          setCurrentStage(stages[currentIndex].text);
          setCompletedStages(prev => [...prev, stages[currentIndex].text]);
          currentIndex++;
          setTimeout(runStage, stages[currentIndex - 1].duration);
        } else {
          setStatus(deploymentData.status === 'active' ? 'live' : 'failed');
        }
      };
      runStage();
    }
  }, [deploymentData, template, navigate]);

  if (status === 'deploying') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center max-w-lg w-full">
          <Loader className="animate-spin mx-auto mb-4 text-blue-600" size={48} />
          <h2 className="text-2xl font-bold mb-2">Deploying Your Website</h2>
          <p className="text-blue-600 font-semibold mb-6">{currentStage}</p>
          <div className="bg-white rounded-lg p-6 shadow-md">
            <div className="space-y-3 text-left">
              {[
                'Creating subdomain DNS record',
                'Configuring Apache web server',
                'Waiting for DNS propagation',
                'Installing SSL certificate',
                'Creating Wagtail CMS site',
                'Finalizing deployment'
              ].map((stage, i) => {
                const isCompleted = completedStages.includes(stage);
                const isCurrent = currentStage === stage;
                return (
                  <div key={i} className="flex items-center gap-3">
                    {isCompleted ? (
                      <CheckCircle className="text-green-600 flex-shrink-0" size={20} />
                    ) : isCurrent ? (
                      <Loader className="animate-spin text-blue-600 flex-shrink-0" size={20} />
                    ) : (
                      <div className="w-5 h-5 border-2 border-gray-300 rounded-full flex-shrink-0" />
                    )}
                    <span className={`text-sm ${isCompleted ? 'text-gray-700' : isCurrent ? 'text-blue-600 font-semibold' : 'text-gray-400'}`}>
                      {stage}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 pt-4 border-t text-xs text-gray-500">
              <p>Domain: <strong>{deploymentData.domain.domain_name}</strong></p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md bg-white rounded-lg shadow-lg p-8 text-center">
          <AlertCircle className="mx-auto text-red-600 mb-4" size={64} />
          <h2 className="text-2xl font-bold mb-2">Deployment Failed</h2>
          <p className="text-gray-600 mb-6">Something went wrong during deployment. Please try again.</p>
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
                href={deploymentData.frontend_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-blue-600 hover:underline break-all"
              >
                {deploymentData.frontend_url}
                <ExternalLink size={16} className="flex-shrink-0" />
              </a>
              <p className="text-sm text-gray-600 mt-2">
                Domain: <strong>{deploymentData.domain.domain_name}</strong>
              </p>
            </div>

            <div className="border rounded-lg p-6 bg-blue-50">
              <h3 className="font-semibold mb-4 text-lg">🔐 CMS Access</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-600">CMS URL</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={deploymentData.cms_url}
                      readOnly
                      className="flex-1 px-3 py-2 bg-white border rounded text-sm"
                    />
                    <a
                      href={deploymentData.cms_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      <ExternalLink size={18} />
                    </a>
                  </div>
                </div>
                <p className="text-sm text-gray-600">
                  ⚠️ Use your admin credentials to manage your website content.
                </p>
              </div>
            </div>

            <div className="border rounded-lg p-6">
              <h3 className="font-semibold mb-3 text-lg">📊 Deployment Details</h3>
              <div className="space-y-2 text-sm">
                <p className="text-gray-700">Status: <span className="text-green-600 font-semibold">{deploymentData.status}</span></p>
                <p className="text-gray-700">Template: <strong>{deploymentData.domain.template.name}</strong></p>
                <p className="text-gray-700">DNS Verified: <span className="text-green-600">{deploymentData.domain.dns_verified ? '✓' : '⏳'}</span></p>
                <p className="text-gray-700">A Record: {deploymentData.domain.a_record_ip}</p>
                <p className="text-gray-700">Domain Type: <strong>{deploymentData.domain.domain_type}</strong></p>
              </div>
            </div>

            <div className="border rounded-lg p-6">
              <h3 className="font-semibold mb-3 text-lg">🎯 Next Steps</h3>
              <ul className="space-y-2 text-gray-700">
                <li>✓ Your site is live and accessible</li>
                <li>✓ Login to CMS to customize your content</li>
                <li>✓ SSL certificate will be configured automatically</li>
                <li>✓ Check your dashboard for deployment status</li>
              </ul>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => window.open(deploymentData.frontend_url, '_blank')}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Visit Website
              </button>
              <button
                onClick={() => navigate('/dashboard')}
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
