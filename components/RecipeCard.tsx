import React from 'react';
import { Recipe } from '../types';
import { Clock, Users, Flame, CheckCircle, AlertCircle, Activity, ChefHat } from 'lucide-react';

interface RecipeCardProps {
  recipe: Recipe;
  imageUrl: string | null;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, imageUrl }) => {
  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 animate-slideUp w-full">
      {/* Image Header */}
      <div className="relative h-64 md:h-80 w-full bg-gray-200">
        {imageUrl ? (
          <img src={imageUrl} alt={recipe.dishName} className="w-full h-full object-cover" />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <ChefHat size={48} className="mb-2 opacity-20" />
          </div>
        )}
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-sm font-bold shadow-sm text-gray-800">
          {recipe.cuisineType}
        </div>
      </div>

      <div className="p-4 md:p-8">
        <div className="flex flex-col md:flex-row justify-between items-start mb-4 gap-2">
          <div className="w-full">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2 break-words">{recipe.dishName}</h2>
            <p className="text-gray-600">{recipe.description}</p>
          </div>
          <div className={`px-4 py-2 rounded-full text-sm font-bold border whitespace-nowrap self-start ${
            recipe.difficulty === 'Easy' ? 'bg-green-50 border-green-200 text-green-700' :
            recipe.difficulty === 'Medium' ? 'bg-yellow-50 border-yellow-200 text-yellow-700' :
            'bg-red-50 border-red-200 text-red-700'
          }`}>
            {recipe.difficulty}
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-2 md:gap-4 mb-8 border-t border-b border-gray-100 py-4">
          <div className="flex flex-col items-center text-center">
            <Clock className="text-orange-500 mb-1" size={20} />
            <span className="text-xs md:text-sm text-gray-500">Time</span>
            <span className="font-semibold text-sm md:text-base">{recipe.prepTimeMinutes + recipe.cookTimeMinutes} min</span>
          </div>
          <div className="flex flex-col items-center text-center">
            <Users className="text-orange-500 mb-1" size={20} />
            <span className="text-xs md:text-sm text-gray-500">Servings</span>
            <span className="font-semibold text-sm md:text-base">{recipe.servings} ppl</span>
          </div>
          <div className="flex flex-col items-center text-center">
            <Flame className="text-orange-500 mb-1" size={20} />
            <span className="text-xs md:text-sm text-gray-500">Calories</span>
            <span className="font-semibold text-sm md:text-base">{recipe.caloriesPerServing} kcal</span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Ingredients */}
          <div>
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <span className="w-2 h-6 bg-orange-500 rounded-full mr-2"></span>
              Ingredients
            </h3>
            <ul className="space-y-3">
              {recipe.ingredients.map((ing, idx) => (
                <li key={idx} className="flex justify-between items-start border-b border-gray-50 pb-2 gap-2">
                  <span className="text-gray-700 font-medium capitalize break-words flex-1">{ing.name}</span>
                  <span className="text-gray-500 text-sm whitespace-nowrap">{ing.quantity}</span>
                </li>
              ))}
            </ul>

            {/* Substitutions */}
            {recipe.substitutions && recipe.substitutions.length > 0 && (
              <div className="mt-6 bg-amber-50 p-4 rounded-xl border border-amber-100">
                <h4 className="font-bold text-amber-800 mb-2 flex items-center">
                  <AlertCircle size={16} className="mr-2" /> Substitutions
                </h4>
                <ul className="text-sm text-amber-900 space-y-1">
                  {recipe.substitutions.map((sub, idx) => (
                    <li key={idx}>
                      Swap <span className="font-semibold">{sub.original}</span> for <span className="font-semibold">{sub.substitute}</span> ({sub.reason})
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Instructions */}
          <div>
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <span className="w-2 h-6 bg-orange-500 rounded-full mr-2"></span>
              Instructions
            </h3>
            <div className="space-y-4">
              {recipe.steps.map((step, idx) => (
                <div key={idx} className="flex">
                  <span className="flex-shrink-0 w-8 h-8 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center font-bold mr-3 text-sm">
                    {idx + 1}
                  </span>
                  <p className="text-gray-600 mt-1 text-sm md:text-base">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Health Analysis */}
        <div className="mt-10 bg-gradient-to-r from-teal-50 to-emerald-50 p-4 md:p-6 rounded-2xl border border-teal-100">
          <div className="flex flex-wrap items-center justify-between mb-4 gap-2">
            <h3 className="text-xl font-bold text-teal-900 flex items-center">
              <Activity className="mr-2" /> Health Analysis
            </h3>
            <div className="flex items-center bg-white px-3 py-1 rounded-full shadow-sm">
              <span className="text-sm font-bold text-teal-700 mr-1">Score:</span>
              <span className="text-lg font-black text-teal-600">{recipe.healthAnalysis.score}/10</span>
            </div>
          </div>
          <p className="text-teal-800 mb-4 italic text-sm md:text-base">"{recipe.healthAnalysis.summary}"</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-teal-700 mb-2 flex items-center"><CheckCircle size={16} className="mr-1"/> Pros</h4>
              <ul className="list-disc list-inside text-teal-800 text-sm">
                {recipe.healthAnalysis.pros.map((pro, i) => <li key={i}>{pro}</li>)}
              </ul>
            </div>
            {recipe.healthAnalysis.cons.length > 0 && (
              <div>
                <h4 className="font-semibold text-teal-700 mb-2 flex items-center"><AlertCircle size={16} className="mr-1"/> Considerations</h4>
                <ul className="list-disc list-inside text-teal-800 text-sm">
                  {recipe.healthAnalysis.cons.map((con, i) => <li key={i}>{con}</li>)}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};