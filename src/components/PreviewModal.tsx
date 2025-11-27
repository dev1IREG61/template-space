import { X, Monitor, Tablet, Smartphone } from "lucide-react";
import { useState } from "react";
import type { Template } from "../types";

interface Props {
  template: Template | null;
  onClose: () => void;
  onSelect: (template: Template) => void;
}

type DeviceView = "desktop" | "tablet" | "mobile";

const deviceSizes = {
  desktop: "w-full",
  tablet: "w-[768px]",
  mobile: "w-[375px]",
};

export default function PreviewModal({ template, onClose, onSelect }: Props) {
  const [deviceView, setDeviceView] = useState<DeviceView>("desktop");

  if (!template) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg w-full max-w-6xl h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h2 className="text-xl font-bold">{template.name}</h2>
            <p className="text-sm text-gray-600">{template.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex gap-1 bg-blue-500 rounded-lg p-1">
              <button
                onClick={() => setDeviceView("desktop")}
                className={`p-2 rounded ${
                  deviceView === "desktop"
                    ? "bg-white shadow"
                    : "hover:bg-gray-200"
                }`}
                title="Desktop view"
              >
                <Monitor size={18} />
              </button>
              <button
                onClick={() => setDeviceView("tablet")}
                className={`p-2 rounded ${
                  deviceView === "tablet"
                    ? "bg-white shadow"
                    : "hover:bg-gray-200"
                }`}
                title="Tablet view"
              >
                <Tablet size={18} />
              </button>
              <button
                onClick={() => setDeviceView("mobile")}
                className={`p-2 rounded ${
                  deviceView === "mobile"
                    ? "bg-white shadow"
                    : "hover:bg-gray-200"
                }`}
                title="Mobile view"
              >
                <Smartphone size={18} />
              </button>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <X size={24} />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto bg-gray-100 flex items-center justify-center">
          <div
            className={`${deviceSizes[deviceView]} h-full bg-white transition-all duration-300`}
          >
            <iframe
              src={template.demoUrl}
              className="w-full h-full border-0"
              title={`Preview of ${template.name}`}
            />
          </div>
        </div>
        <div className="p-4 border-t flex gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={() => onSelect(template)}
            className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
          >
            Use This Template
          </button>
        </div>
      </div>
    </div>
  );
}
