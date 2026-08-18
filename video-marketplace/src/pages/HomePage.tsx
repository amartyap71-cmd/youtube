import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Film, PlusCircle, UploadCloud } from 'lucide-react';
import { useVideos } from '../context/VideoContext';
import { FeaturedBanner } from '../components/video/FeaturedBanner';
import { CategoryPills } from '../components/video/CategoryPills';
import { VideoCard } from '../components/video/VideoCard';

export const HomePage: React.FC = () => {
  const { videos, selectedCategory } = useVideos();

  // Featured video is either top video or first
  const featuredVideo = videos.length > 0 ? videos[0] : null;

  // Filter by category
  const filteredVideos = videos.filter((video) => {
    if (selectedCategory === 'all') return true;
    const catMap: Record<string, string> = {
      tech: 'Tech & Code',
      cinematic: 'Cinematography',
      '3d': '3D & Animation',
      gaming: 'Gaming',
      tutorials: 'Tutorials',
      ai: 'AI & Tools',
      music: 'Sound & Music',
    };
    return video.category.toLowerCase().includes((catMap[selectedCategory] || selectedCategory).toLowerCase());
  });

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Hero Spotlight Banner if videos exist */}
      {featuredVideo && selectedCategory === 'all' && (
        <FeaturedBanner video={featuredVideo} />
      )}

      {/* Category Pills Filter */}
      <div className="sticky top-[60px] z-20 py-2 bg-background/90 backdrop-blur-md">
        <CategoryPills />
      </div>

      {/* Main Video Feed */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-primary-400" />
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              {selectedCategory === 'all' ? 'Video Catalog' : `${filteredVideos.length} Videos in Category`}
            </h2>
          </div>
          {filteredVideos.length > 0 && (
            <span className="text-xs text-gray-400 font-medium">
              {filteredVideos.length} {filteredVideos.length === 1 ? 'video' : 'videos'}
            </span>
          )}
        </div>

        {filteredVideos.length === 0 ? (
          <div className="py-20 text-center bg-card border border-surfaceBorder rounded-3xl p-8 space-y-4 max-w-lg mx-auto shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-primary-600/20 text-primary-400 flex items-center justify-center mx-auto">
              <UploadCloud className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-gray-100">Welcome to StreamVibe</h3>
            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
              No videos have been uploaded yet. Open the Creator Studio to publish your first video and share it with the world!
            </p>
            <div className="pt-2">
              <Link
                to="/dashboard"
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-primary-500/25 transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Upload First Video</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
            {filteredVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
