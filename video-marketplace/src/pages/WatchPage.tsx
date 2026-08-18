import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ThumbsUp,
  Bookmark,
  Share2,
  Bell,
  Check,
  Eye,
  Calendar,
  Sparkles,
  Layers,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useVideos } from '../context/VideoContext';
import { CustomVideoPlayer } from '../components/player/CustomVideoPlayer';
import { CommentSection } from '../components/comments/CommentSection';
import { VideoCard } from '../components/video/VideoCard';
import { ShareModal } from '../components/video/ShareModal';
import { formatViews, formatTimeAgo } from '../lib/utils';

export const WatchPage: React.FC = () => {
  const { videoId } = useParams<{ videoId: string }>();
  const {
    getVideoById,
    videos,
    toggleLikeVideo,
    toggleSaveVideo,
    savedVideoIds,
    toggleSubscribe,
    incrementViews,
  } = useVideos();

  const [isTheater, setIsTheater] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  const video = videoId ? getVideoById(videoId) : undefined;
  const isSaved = video ? savedVideoIds.includes(video.id) : false;

  // Scroll to top when videoId changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [videoId]);

  if (!video) {
    return (
      <div className="py-24 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">Video not found</h2>
        <p className="text-sm text-gray-400">The video you are looking for does not exist or has been removed.</p>
        <Link
          to="/"
          className="inline-block px-5 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-semibold"
        >
          Return to Home
        </Link>
      </div>
    );
  }

  const relatedVideos = videos.filter((v) => v.id !== video.id);

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      {/* Video Player Section */}
      <div className="w-full">
        <CustomVideoPlayer
          src={video.video_url}
          poster={video.thumbnail_url}
          title={video.title}
          autoPlay={true}
          isTheater={isTheater}
          onToggleTheater={() => setIsTheater(!isTheater)}
        />
      </div>

      {/* Main Content Grid: Video Details + Comments vs Sidebar */}
      <div className={`grid grid-cols-1 ${isTheater ? 'lg:grid-cols-1 max-w-5xl mx-auto' : 'lg:grid-cols-12'} gap-8`}>
        {/* Left Column: Title, Actions, Creator, Description, Comments */}
        <div className={isTheater ? 'w-full' : 'lg:col-span-8 space-y-6'}>
          {/* Title */}
          <h1 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
            {video.title}
          </h1>

          {/* Metadata & Social Actions Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-surfaceBorder">
            {/* Creator Information & Subscribe */}
            <div className="flex items-center space-x-3">
              <Link to={`/channel/${video.user?.username || 'creator'}`}>
                <img
                  src={video.user?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                  alt={video.user?.full_name || 'Creator'}
                  className="w-11 h-11 rounded-full object-cover border border-white/20 hover:ring-2 hover:ring-primary-500 transition-all"
                />
              </Link>
              <div>
                <Link
                  to={`/channel/${video.user?.username || 'creator'}`}
                  className="font-bold text-sm text-gray-100 hover:text-primary-300 transition-colors block"
                >
                  {video.user?.full_name || 'Creator'}
                </Link>
                <p className="text-xs text-gray-400">
                  {formatViews(video.user?.subscribers_count || 142000)} subscribers
                </p>
              </div>

              {/* Subscribe Button */}
              <button
                onClick={() => video.user && toggleSubscribe(video.user.id)}
                className={`ml-2 px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
                  video.user?.is_subscribed
                    ? 'bg-surface text-gray-300 border border-white/10 hover:bg-white/10'
                    : 'bg-white text-black hover:bg-gray-200 shadow-md'
                }`}
              >
                {video.user?.is_subscribed ? (
                  <>
                    <Bell className="w-3.5 h-3.5 fill-current" />
                    <span>Subscribed</span>
                  </>
                ) : (
                  <span>Subscribe</span>
                )}
              </button>
            </div>

            {/* Action Buttons: Like, Save, Share */}
            <div className="flex items-center space-x-2 self-start sm:self-auto">
              {/* Like Button */}
              <button
                onClick={() => toggleLikeVideo(video.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  video.is_liked
                    ? 'bg-primary-600 text-white border-primary-500 shadow-lg shadow-primary-600/30'
                    : 'bg-surface hover:bg-surfaceBorder text-gray-300 hover:text-white border-white/5'
                }`}
              >
                <ThumbsUp className={`w-4 h-4 ${video.is_liked ? 'fill-white' : ''}`} />
                <span>{formatViews(video.likes_count)}</span>
              </button>

              {/* Save / Bookmark Button */}
              <button
                onClick={() => toggleSaveVideo(video.id)}
                className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  isSaved
                    ? 'bg-primary-600/20 text-primary-400 border-primary-500/40'
                    : 'bg-surface hover:bg-surfaceBorder text-gray-300 hover:text-white border-white/5'
                }`}
                title={isSaved ? 'Saved to library' : 'Save'}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
              </button>

              {/* Share Button */}
              <button
                onClick={() => setShowShareModal(true)}
                className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-surface hover:bg-surfaceBorder text-gray-300 hover:text-white border border-white/5 transition-all"
              >
                <Share2 className="w-4 h-4" />
                <span className="hidden sm:inline">Share</span>
              </button>
            </div>
          </div>

          {/* Description Box */}
          <div className="p-4 sm:p-5 rounded-2xl bg-card border border-surfaceBorder space-y-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-300 font-semibold">
              <span className="flex items-center space-x-1">
                <Eye className="w-3.5 h-3.5 text-primary-400" />
                <span>{formatViews(video.views_count)} views</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                <span>Uploaded {formatTimeAgo(video.created_at)}</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-primary-600/20 text-primary-300 border border-primary-500/30 text-[11px]">
                {video.category}
              </span>
            </div>

            <p className={`text-sm text-gray-300 whitespace-pre-line leading-relaxed ${
              !showFullDescription ? 'line-clamp-3' : ''
            }`}>
              {video.description}
            </p>

            {/* Tags */}
            {video.tags && video.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {video.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs text-primary-400 hover:underline cursor-pointer"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Expand / Collapse Button */}
            <button
              onClick={() => setShowFullDescription(!showFullDescription)}
              className="text-xs font-semibold text-gray-400 hover:text-white flex items-center space-x-1 pt-1"
            >
              <span>{showFullDescription ? 'Show less' : 'Show more'}</span>
              {showFullDescription ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Comments Section Component */}
          <CommentSection videoId={video.id} />
        </div>

        {/* Right Column: Up Next / Related Videos */}
        <div className={isTheater ? 'w-full pt-6' : 'lg:col-span-4 space-y-4'}>
          <div className="flex items-center space-x-2 pb-2">
            <Sparkles className="w-4 h-4 text-primary-400" />
            <h3 className="text-base font-bold text-white">Up Next</h3>
          </div>

          <div className="space-y-3">
            {relatedVideos.map((item) => (
              <VideoCard
                key={item.id}
                video={item}
                layout="horizontal"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <ShareModal
          title={video.title}
          url={window.location.href}
          onClose={() => setShowShareModal(false)}
        />
      )}
    </div>
  );
};
