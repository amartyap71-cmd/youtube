import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Sparkles, Flame, Eye } from 'lucide-react';
import { Video } from '../../types';
import { formatViews } from '../../lib/utils';
import { useVideos } from '../../context/VideoContext';

interface FeaturedBannerProps {
  video: Video;
}

export const FeaturedBanner: React.FC<FeaturedBannerProps> = ({ video }) => {
  const navigate = useNavigate();
  const { incrementViews } = useVideos();

  const handlePlayClick = () => {
    incrementViews(video.id);
    navigate(`/watch/${video.id}`);
  };

  return (
    <div className="relative w-full rounded-3xl overflow-hidden mb-8 border border-white/10 shadow-2xl bg-surface group">
      {/* Background Poster Image with Ambient Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={video.thumbnail_url}
          alt={video.title}
          className="w-full h-full object-cover object-center transform scale-105 group-hover:scale-110 transition-transform duration-700 filter brightness-[0.45] contrast-125"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/40 to-transparent" />
      </div>

      {/* Content Container */}
      <div className="relative z-10 p-6 sm:p-8 md:p-12 max-w-3xl flex flex-col justify-end min-h-[360px] md:min-h-[420px]">
        {/* Spotlight Pill */}
        <div className="flex items-center space-x-2 mb-3">
          <span className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-primary-600/90 text-white text-xs font-bold tracking-wide backdrop-blur-md shadow-lg shadow-primary-600/30">
            <Flame className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            <span>FEATURED SPOTLIGHT</span>
          </span>
          <span className="px-3 py-1 rounded-full bg-white/10 text-gray-200 text-xs font-semibold backdrop-blur-md">
            {video.category}
          </span>
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight mb-3 line-clamp-2">
          {video.title}
        </h1>

        {/* Description */}
        <p className="text-sm sm:text-base text-gray-300 line-clamp-2 mb-6 max-w-2xl leading-relaxed">
          {video.description}
        </p>

        {/* Meta & CTA Buttons */}
        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={handlePlayClick}
            className="flex items-center space-x-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-primary-600 via-indigo-600 to-pink-600 hover:from-primary-500 hover:to-pink-500 text-white font-bold text-sm sm:text-base shadow-xl shadow-primary-500/30 transform hover:-translate-y-0.5 transition-all"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>Watch Now</span>
          </button>

          {/* Creator Pill */}
          <div className="flex items-center space-x-3 bg-black/40 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10">
            <img
              src={video.user?.avatar_url}
              alt={video.user?.full_name}
              className="w-8 h-8 rounded-full object-cover border border-white/20"
            />
            <div className="flex flex-col text-xs">
              <span className="font-semibold text-white">
                {video.user?.full_name}
              </span>
              <span className="text-gray-400 flex items-center space-x-1">
                <Eye className="w-3 h-3" />
                <span>{formatViews(video.views_count)} views</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
