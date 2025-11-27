import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface Props {
  onComplete: () => void;
}

const tourSteps = [
  {
    target: 'search',
    title: 'Search Templates',
    description: 'Use the search bar to find templates by name or description.',
    position: 'bottom' as const
  },
  {
    target: 'categories',
    title: 'Filter by Category',
    description: 'Click on category buttons to filter templates by type (Business, Portfolio, etc.).',
    position: 'bottom' as const
  },
  {
    target: 'sort',
    title: 'Sort Templates',
    description: 'Sort templates by rating or price to find the best match for you.',
    position: 'bottom' as const
  },
  {
    target: 'favorites',
    title: 'Save Favorites',
    description: 'Click the heart icon on any template to add it to your favorites list.',
    position: 'bottom' as const
  },
  {
    target: 'cart',
    title: 'Shopping Cart',
    description: 'Add templates to cart and checkout multiple templates at once.',
    position: 'bottom' as const
  },
  {
    target: 'dashboard',
    title: 'Your Dashboard',
    description: 'Access your purchased templates, credentials, and manage custom domains.',
    position: 'bottom' as const
  }
];

export default function GuidedTour({ onComplete }: Props) {
  const [currentStep, setCurrentStep] = useState(0);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    const element = document.getElementById(step.target);
    if (element) {
      const rect = element.getBoundingClientRect();
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      setTimeout(() => {
        const updatedRect = element.getBoundingClientRect();
        setTooltipPosition({
          top: updatedRect.bottom + 10,
          left: updatedRect.left + updatedRect.width / 2
        });
      }, 300);
    }
  }, [currentStep]);

  const nextStep = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const skip = () => {
    onComplete();
  };

  const step = tourSteps[currentStep];
  const element = document.getElementById(step.target);
  const rect = element?.getBoundingClientRect();

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-70 z-40" onClick={skip} />
      
      {rect && (
        <div
          className="fixed border-4 border-blue-500 rounded-lg pointer-events-none z-50"
          style={{
            top: rect.top - 4,
            left: rect.left - 4,
            width: rect.width + 8,
            height: rect.height + 8
          }}
        />
      )}
      
      <div 
        className="fixed bg-white rounded-lg p-6 max-w-md w-full shadow-xl z-50 -translate-x-1/2"
        style={{
          top: tooltipPosition.top,
          left: tooltipPosition.left
        }}
      >
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-bold">{step.title}</h3>
            <p className="text-sm text-gray-500">Step {currentStep + 1} of {tourSteps.length}</p>
          </div>
          <button onClick={skip} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>
        
        <p className="text-gray-600 mb-6">{step.description}</p>
        
        <div className="flex gap-3">
          <button
            onClick={skip}
            className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300"
          >
            Skip Tour
          </button>
          <button
            onClick={nextStep}
            className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
          >
            {currentStep < tourSteps.length - 1 ? 'Next' : 'Finish'}
          </button>
        </div>
        
        <div className="flex gap-1 mt-4 justify-center">
          {tourSteps.map((_, index) => (
            <div
              key={index}
              className={`h-2 w-2 rounded-full ${
                index === currentStep ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
      </div>
      
      {rect && (
        <svg className="fixed inset-0 pointer-events-none z-45" style={{ width: '100%', height: '100%' }}>
          <defs>
            <mask id="spotlight">
              <rect x="0" y="0" width="100%" height="100%" fill="white" />
              <rect
                x={rect.left - 4}
                y={rect.top - 4}
                width={rect.width + 8}
                height={rect.height + 8}
                rx="8"
                fill="black"
              />
            </mask>
          </defs>
          <rect x="0" y="0" width="100%" height="100%" fill="rgba(0,0,0,0.5)" mask="url(#spotlight)" />
        </svg>
      )}
    </>
  );
}
