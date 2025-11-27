import { Code, Palette, Settings } from 'lucide-react';

interface Props {
  onClose: () => void;
  onStartTour: () => void;
}

export default function WelcomeModal({ onClose, onStartTour }: Props) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg p-8 max-w-2xl w-full">
        <h2 className="text-3xl font-bold mb-4">Welcome to Template Marketplace! 🎉</h2>
        <p className="text-gray-600 mb-6">
          Discover professional website templates built with modern technology and easy content management.
        </p>
        
        <div className="grid gap-4 mb-6">
          <div className="flex gap-4 items-start p-4 bg-blue-50 rounded-lg">
            <Code className="text-blue-600 flex-shrink-0" size={24} />
            <div>
              <h3 className="font-semibold mb-1">Built with React, TypeScript & Tailwind CSS</h3>
              <p className="text-sm text-gray-600">Modern, fast, and responsive templates using the latest web technologies with type safety.</p>
            </div>
          </div>
          
          <div className="flex gap-4 items-start p-4 bg-green-50 rounded-lg">
            <Settings className="text-green-600 flex-shrink-0" size={24} />
            <div>
              <h3 className="font-semibold mb-1">Powered by Wagtail CMS</h3>
              <p className="text-sm text-gray-600">Manage your content easily with a powerful, user-friendly admin interface.</p>
            </div>
          </div>
          
          <div className="flex gap-4 items-start p-4 bg-purple-50 rounded-lg">
            <Palette className="text-purple-600 flex-shrink-0" size={24} />
            <div>
              <h3 className="font-semibold mb-1">Fully Customizable</h3>
              <p className="text-sm text-gray-600">Edit content, images, and styling through an intuitive dashboard.</p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Skip Tour
          </button>
          <button
            onClick={onStartTour}
            className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Start Guided Tour
          </button>
        </div>
      </div>
    </div>
  );
}
