import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Loader, ArrowLeft, Globe, CheckCircle } from "lucide-react";
import type { Template } from "../types";
import { api } from "../services/api";

export default function SubdomainPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const template = location.state?.template as Template;
  const [subdomain, setSubdomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [deployStage, setDeployStage] = useState("");
  const [completedStages, setCompletedStages] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);

  if (!template) {
    navigate("/");
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    setShowModal(true);
    const stages = [
      'Deploying your template...',
      'Configuring Apache server...',
      'Setting up DNS records...',
      'Installing SSL certificate...',
      'Finalizing deployment...'
    ];

    let stageIndex = 0;
    const stageInterval = setInterval(() => {
      if (stageIndex < stages.length) {
        setDeployStage(stages[stageIndex]);
        setCompletedStages(prev => [...prev, stages[stageIndex]]);
        stageIndex++;
      }
    }, 1500);

    try {
      const templateId = template.templateId || parseInt(template.id.replace("template-", ""));
      const response = await api.createSubdomain(subdomain, templateId);
      clearInterval(stageInterval);
      
      // Save to purchases
      const existingPurchases = JSON.parse(localStorage.getItem("purchases") || "[]");
      const purchase = {
        id: `${response.domain.id}_${template.id}`,
        templateId: template.id,
        template: template,
        purchasedAt: new Date().toISOString(),
        frontendUrl: response.frontend_url,
        cmsUrl: response.cms_url,
        domainName: response.domain.domain_name,
        domainId: response.domain.id,
        status: response.status,
        dnsVerified: response.domain.dns_verified,
        aRecordIp: response.domain.a_record_ip
      };

      if (!existingPurchases.some((p: any) => p.id === purchase.id)) {
        existingPurchases.push(purchase);
        localStorage.setItem("purchases", JSON.stringify(existingPurchases));
      }

      // Remove from cart
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      localStorage.setItem("cart", JSON.stringify(cart.filter((item: any) => item.template.id !== template.id)));
      window.dispatchEvent(new Event("cartUpdated"));

      navigate("/deploy", { state: { deploymentData: response, template } });
    } catch (err: any) {
      clearInterval(stageInterval);
      const errorDetails = err.response?.data?.details;
      const errorMsg = errorDetails?.subdomain_name?.[0] || err.response?.data?.message || err.message || "Failed to create subdomain";
      setError(errorMsg);
      
      if (errorDetails?.subdomain_name?.[0]?.includes('already taken')) {
        const baseName = subdomain.replace(/\d+$/, '');
        const randomSuffix = Math.floor(Math.random() * 999);
        setSuggestions([
          `${baseName}${randomSuffix}`,
          `${baseName}-${new Date().getFullYear()}`,
          `${baseName}-site`,
          `my-${baseName}`
        ]);
      }
    } finally {
      setLoading(false);
      setDeployStage("");
      setShowModal(false);
      setCompletedStages([]);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft size={20} />
            Back
          </button>

          <div className="text-center mb-8">
            <Globe className="mx-auto text-blue-600 mb-4" size={48} />
            <h1 className="text-3xl font-bold mb-2">Choose Your Subdomain</h1>
            <p className="text-gray-600">Deploy {template.name} with a new subdomain</p>
          </div>

          <div className="mb-6 p-4 bg-blue-50 rounded-lg flex gap-3">
            <img
              src={template.thumbnail}
              alt={template.name}
              className="w-20 h-20 object-cover rounded"
            />
            <div className="flex-1">
              <h3 className="font-semibold">{template.name}</h3>
              <p className="text-sm text-gray-600">{template.category}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                Subdomain
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={subdomain}
                  onChange={(e) =>
                    setSubdomain(
                      e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "")
                    )
                  }
                  required
                  pattern="[a-z0-9-]+"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="mysite"
                />
                <span className="text-gray-600">.dogskansascity.com</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Only lowercase letters, numbers, and hyphens allowed
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                <p className="font-semibold">{error}</p>
                {suggestions.length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs mb-1">Try these available options:</p>
                    <div className="flex flex-wrap gap-2">
                      {suggestions.map(s => (
                        <button
                          key={s}
                          onClick={() => { setSubdomain(s); setError(''); setSuggestions([]); }}
                          className="px-2 py-1 bg-white text-red-700 border border-red-300 rounded text-xs hover:bg-red-100"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !subdomain}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader className="animate-spin" size={20} />
                  {deployStage || 'Creating Subdomain...'}
                </>
              ) : (
                "Deploy Template"
              )}
            </button>
          </form>

          <p className="text-xs text-gray-500 text-center mt-6">
            Your template will be deployed to:{" "}
            <strong>{subdomain || "yoursite"}.dogskansascity.com</strong>
          </p>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <div className="text-center mb-6">
              <Loader className="animate-spin mx-auto text-blue-600 mb-3" size={48} />
              <h3 className="text-xl font-bold">Deploying Your Website</h3>
            </div>
            <div className="space-y-3">
              {[
                'Deploying your template...',
                'Configuring Apache server...',
                'Setting up DNS records...',
                'Installing SSL certificate...',
                'Finalizing deployment...'
              ].map((stage, i) => {
                const isCompleted = completedStages.includes(stage);
                const isCurrent = deployStage === stage;
                return (
                  <div key={i} className="flex items-center gap-3">
                    {isCompleted ? (
                      <CheckCircle className="text-green-500 flex-shrink-0" size={24} />
                    ) : isCurrent ? (
                      <Loader className="animate-spin text-blue-500 flex-shrink-0" size={24} />
                    ) : (
                      <div className="w-6 h-6 border-2 border-gray-300 rounded-full flex-shrink-0" />
                    )}
                    <span className={`${
                      isCompleted ? 'text-green-600 font-semibold' : 
                      isCurrent ? 'text-blue-600 font-semibold' : 
                      'text-gray-400'
                    }`}>
                      {stage}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
