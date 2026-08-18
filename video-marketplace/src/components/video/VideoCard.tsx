import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Play, Bookmark, Share2, Check } from 'lucide-react';
import { Video } from '../../types';
import { formatDuration, formatViews, formatTimeAgo } from '../../lib/utils';
import { useVideos } from '../../context/VideoContext';
import { ShareModal } from './ShareModal';

interface VideoCardProps {
  video: Video;
  layout?: 'grid' | 'horizontal';
}

export const VideoCard: React.FC<VideoCardProps> = ({ video, layout = 'grid' }) => {
  const { toggleSaveVideo, savedVideoIds, incrementViews } = useVideos();
  const [isHovered, setIsHovered] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const navigate = useNavigate();

  const isSaved = savedVideoIds.includes(video.id);

  const handleCardClick = () => {
    incrementViews(video.id);
    navigate(`/watch/${video.id}`);
  };

  if (layout === 'horizontal') {
    return (
      <div className="flex space-x-3 group cursor-pointer p-1.5 rounded-2xl hover:bg-surface/80 transition-all">
        {/* Thumbnail */}
        <div
          onClick={handleCardClick}
          className="relative w-40 sm:w-48 aspect-video rounded-xl overflow-hidden bg-surface flex-shrink-0"
        >
          <img
            src={video.thumbnail_url}
            alt={video.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          <div className="absolute bottom-1.5 right-1.5 bg-black/80 text-white text-[11px] font-mono px-1.5 py-0.5 rounded-md backdrop-blur-sm">
            {formatDuration(video.duration)}
          </div>
          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center shadow">
              <Play className="w-4 h-4 fill-white ml-0.5" />
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col justify-between py-0.5 flex-1 min-w-0">
          <div>
            <h4
              onClick={handleCardClick}
              className="text-sm font-semibold text-gray-100 line-clamp-2 hover:text-primary-400 transition-colors"
            >
              {video.title}
            </h4>
            <Link
              to={`/channel/${video.user?.username || 'creator'}`}
              className="text-xs text-gray-400 hover:text-white mt-1 block truncate"
              onClick={(e) => e.stopPropagation()}
            >
              {video.user?.full_name || 'Creator'}
            </Link>
          </div>
          <div className="text-[11px] text-gray-400 flex items-center space-x-1.5">
            <span>{formatViews(video.views_count)} views</span>
            <span>•</span>
            <span>{formatTimeAgo(video.created_at)}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        className="flex flex-col group cursor-pointer rounded-2xl overflow-hidden bg-card/60 border border-surfaceBorder hover:border-primary-500/40 hover:bg-card hover:shadow-xl hover:shadow-primary-500/5 transition-all duration-300"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Video Thumbnail with Hover Overlay */}
        <div
          onClick={handleCardClick}
          className="relative aspect-video w-full bg-surface overflow-hidden"
        >
          <img
            src={video.thumbnail_url}
            alt={video.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />

          {/* Duration Badge */}
          <div className="absolute bottom-2.5 right-2.5 bg-black/85 text-white text-xs font-mono font-medium px-2 py-0.5 rounded-lg backdrop-blur-md border border-white/10">
            {formatDuration(video.duration)}
          </div>

          {/* Category Tag */}
          <div className="absolute top-2.5 left-2.5 bg-primary-600/90 text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-lg backdrop-blur-md shadow">
            {video.category}
          </div>

          {/* Hover Play Button */}
          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-primary-600/95 text-white flex items-center justify-center pl-0.5 shadow-lg transform transition-transform group-hover:scale-110">
              <Play className="w-6 h-6 fill-white" />
            </div>
          </div>
        </div>

        {/* Video Details Card */}
        <div className="p-4 flex space-x-3">
          {/* Creator Avatar */}
          <Link
            to={`/channel/${video.user?.username || 'creator'}`}
            onClick={(e) => e.stopPropagation()}
            className="flex-shrink-0 relative group/avatar"
          >
            <img
              src={video.user?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
              alt={video.user?.full_name || 'Creator'}
              className="w-10 h-10 rounded-full object-cover border border-white/10 group-hover/avatar:ring-2 group-hover/avatar:ring-primary-500 transition-all"
            />
          </Link>

          {/* Title & Metadata */}
          <div className="flex-1 min-w-0">
            <h3
              onClick={handleCardClick}
              className="text-sm font-semibold text-gray-100 line-clamp-2 leading-snug group-hover:text-primary-300 transition-colors"
              title={video.title}
            >
              {video.title}
            </h3>

            <div className="mt-1 flex items-center justify-between">
              <Link
                to={`/channel/${video.user?.username || 'creator'}`}
                onClick={(e) => e.stopPropagation()}
                className="text-xs text-gray-400 hover:text-white transition-colors truncate font-medium max-w-[160px]"
              >
                {video.user?.full_name || 'Creator'}
              </Link>
            </div>

            <div className="mt-1 flex items-center text-xs text-gray-400 space-x-1.5">
              <span>{formatViews(video.views_count)} views</span>
              <span>•</span>
              <span>{formatTimeAgo(video.created_at)}</span>
            </div>
          </div>

          {/* Quick Action Buttons on hover */}
          <div className="flex flex-col space-y-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleSaveVideo(video.id);
              }}
              className={`p-1.5 rounded-lg border transition-colors ${
                isSaved
                  ? 'bg-primary-600/20 text-primary-400 border-primary-500/40'
                  : 'text-gray-400 hover:text-white hover:bg-surface border-transparent'
              }`}
              title={isSaved ? 'Saved to library' : 'Save to library'}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowShare(true);
              }}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-surface transition-colors"
              title="Share"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Share Modal */}
      {showShare && (
        <ShareModal
          title={video.title}
          url={`${window.location.origin}/watch/${video.id}`}
          onClose={() => setShowShare(false)}
        />
      )}
    </>
  );
};
