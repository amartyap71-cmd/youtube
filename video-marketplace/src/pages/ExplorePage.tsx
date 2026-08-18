import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Compass, SlidersHorizontal, Film, X } from 'lucide-react';
import { useVideos } from '../context/VideoContext';
import { CategoryPills } from '../components/video/CategoryPills';
import { VideoCard } from '../components/video/VideoCard';

export const ExplorePage: React.FC = () => {
  const { videos, searchQuery, setSearchQuery, selectedCategory } = useVideos();
  const [searchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'likes'>('popular');

  const queryParam = searchParams.get('q') || searchQuery;

  // Filter videos
  const filtered = videos.filter((video) => {
    // Category match
    const catMap: Record<string, string> = {
      tech: 'Tech & Code',
      cinematic: 'Cinematography',
      '3d': '3D & Animation',
      gaming: 'Gaming',
      tutorials: 'Tutorials',
      ai: 'AI & Tools',
      music: 'Sound & Music',
    };
    const categoryMatches =
      selectedCategory === 'all' ||
      video.category.toLowerCase().includes((catMap[selectedCategory] || selectedCategory).toLowerCase());

    // Search query match
    if (!queryParam.trim()) return categoryMatches;
    const query = queryParam.toLowerCase();
    const titleMatch = video.title.toLowerCase().includes(query);
    const descMatch = video.description.toLowerCase().includes(query);
    const creatorMatch = video.user?.full_name.toLowerCase().includes(query) || video.user?.username.toLowerCase().includes(query);
    const tagMatch = video.tags.some(t => t.toLowerCase().includes(query));

    return categoryMatches && (titleMatch || descMatch || creatorMatch || tagMatch);
  });

  // Sort
  const sortedVideos = [...filtered].sort((a, b) => {
    if (sortBy === 'popular') return b.views_count - a.views_count;
    if (sortBy === 'likes') return b.likes_count - a.likes_count;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  return (
    <div className="space-y-6 pb-16 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Compass className="w-6 h-6 text-primary-400" />
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Explore & Discover
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Browse through curated open films, developer guides, visual effects, and tutorials
          </p>
        </div>

        {/* Sort Select */}
        <div className="flex items-center space-x-2 self-start md:self-auto">
          <SlidersHorizontal className="w-4 h-4 text-gray-400" />
          <span className="text-xs text-gray-400">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-surface border border-surfaceBorder rounded-xl px-3 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-primary-500 font-semibold"
          >
            <option value="popular">Most Popular (Views)</option>
            <option value="likes">Most Liked</option>
            <option value="newest">Latest Uploads</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <CategoryPills />

      {/* Search status if searching */}
      {queryParam && (
        <div className="flex items-center justify-between p-3 rounded-2xl bg-surface border border-surfaceBorder text-xs text-gray-300">
          <span>
            Search results for <span className="text-primary-300 font-bold">"{queryParam}"</span> ({sortedVideos.length} found)
          </span>
          <button
            onClick={() => setSearchQuery('')}
            className="flex items-center space-x-1 text-gray-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear search</span>
          </button>
        </div>
      )}

      {/* Results Grid */}
      {sortedVideos.length === 0 ? (
        <div className="py-20 text-center bg-card border border-surfaceBorder rounded-3xl space-y-3">
          <Film className="w-12 h-12 text-gray-600 mx-auto" />
          <h3 className="text-base font-bold text-gray-300">No videos found</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Try adjusting your search keywords or switching category filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedVideos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}
    </div>
  );
};
