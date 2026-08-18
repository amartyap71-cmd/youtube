import React from 'react';
import { CATEGORIES } from '../../lib/mockData';
import { useVideos } from '../../context/VideoContext';

export const CategoryPills: React.FC = () => {
  const { selectedCategory, setSelectedCategory } = useVideos();

  return (
    <div className="flex items-center space-x-2 overflow-x-auto pb-3 pt-1 scrollbar-none no-scrollbar select-none">
      {CATEGORIES.map((category) => {
        const isSelected = selectedCategory === category.id;
        return (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
              isSelected
                ? 'bg-gradient-to-r from-primary-600 to-indigo-600 text-white shadow-lg shadow-primary-500/25 scale-[1.02]'
                : 'bg-surface hover:bg-surfaceBorder text-gray-300 hover:text-white border border-white/5'
            }`}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
};
