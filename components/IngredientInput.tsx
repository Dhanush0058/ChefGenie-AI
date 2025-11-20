import React, { useState, KeyboardEvent } from 'react';
import { Plus, X } from 'lucide-react';

interface IngredientInputProps {
  ingredients: string[];
  setIngredients: (ingredients: string[]) => void;
  label: string;
  placeholder: string;
}

export const IngredientInput: React.FC<IngredientInputProps> = ({ ingredients, setIngredients, label, placeholder }) => {
  const [inputValue, setInputValue] = useState('');

  const handleAdd = () => {
    if (!inputValue.trim()) return;

    // Split by comma to allow bulk entry (e.g. "tomato, onion, garlic")
    const newItems = inputValue
      .split(',')
      .map(item => item.trim().toLowerCase())
      .filter(item => item.length > 0 && !ingredients.includes(item));

    if (newItems.length > 0) {
      setIngredients([...ingredients, ...newItems]);
      setInputValue('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  };

  const removeIngredient = (ing: string) => {
    setIngredients(ingredients.filter(i => i !== ing));
  };

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      <div className="flex gap-2 mb-3 items-center w-full">
        <input
          type="text"
          className="flex-1 min-w-0 h-10 bg-white text-gray-900 border border-gray-300 rounded-lg px-4 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all text-sm placeholder-gray-400"
          placeholder={placeholder}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          onClick={handleAdd}
          className="h-10 w-10 shrink-0 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors flex items-center justify-center shadow-sm"
          aria-label="Add ingredient"
        >
          <Plus size={20} />
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {ingredients.map((ing) => (
          <span key={ing} className="bg-orange-50 border border-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm flex items-center animate-fadeIn">
            {ing}
            <button onClick={() => removeIngredient(ing)} className="ml-2 text-orange-400 hover:text-orange-600 flex items-center justify-center">
              <X size={14} />
            </button>
          </span>
        ))}
        {ingredients.length === 0 && (
          <span className="text-gray-400 text-sm italic py-1">No items added yet...</span>
        )}
      </div>
    </div>
  );
};