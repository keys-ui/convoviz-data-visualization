import React from "react";

interface ModelSelectorProps {
  selectedModel: string;
  onModelChange: (model: string) => void;
  models: string[];
}

const ModelSelector: React.FC<ModelSelectorProps> = ({
  selectedModel,
  onModelChange,
  models,
}) => {
  return (
    <div>
      <label
        htmlFor="llm-model-selector"
        className="block text-sm font-medium text-gray-700 dark:text-gray-200"
      >
        Select LLM Model
      </label>
      <select
        id="llm-model-selector"
        value={selectedModel}
        onChange={(e) => onModelChange(e.target.value)}
        className="mt-1 block w-full py-2 px-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
      >
        {models.map((model) => (
          <option key={model} value={model}>
            {model}
          </option>
        ))}
      </select>
    </div>
  );
};

export default ModelSelector;
