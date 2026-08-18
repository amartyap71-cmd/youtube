import React, { useState } from 'react';
import { ThumbsUp, Bookmark, Clock, Trash2, Film, Sparkles } from 'lucide-react';
import { useVideos } from '../context/VideoContext';
import { VideoCard } from '../components/video/VideoCard';
import { formatTimeAgo } from '../lib/utils';

export const LibraryPage: React.FC = () => {
  const { videos, likedVideoIds, savedVideoIds, watchHistory } = useVideos();
  const [activeTab, setActiveTab] = useState<'liked' | 'saved' | 'history'>('liked');

  const likedVideos = videos.filter((v) => likedVideoIds.includes(v.id));
  const savedVideos = videos.filter((v) => savedVideoIds.includes(v.id));

  return (
    <div className="space-y-6 pb-16 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">
          Your Personal Library
        </h1>
        <p className="text-xs sm:text-sm text-gray-400 mt-1">
          Access your liked videos, saved watchlists, and playback history
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-surfaceBorder pb-3">
        <button
          onClick={() => setActiveTab('liked')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'liked'
              ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/25'
              : 'text-gray-400 hover:text-white hover:bg-surface'
          }`}
        >
          <ThumbsUp className="w-4 h-4" />
          <span>Liked Videos</span>
          <span className="ml-1 px-1.5 py-0.5 text-[10px] bg-black/40 rounded-full">
            {likedVideos.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('saved')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'saved'
              ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/25'
              : 'text-gray-400 hover:text-white hover:bg-surface'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>Saved / Watch Later</span>
          <span className="ml-1 px-1.5 py-0.5 text-[10px] bg-black/40 rounded-full">
            {savedVideos.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'history'
              ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/25'
              : 'text-gray-400 hover:text-white hover:bg-surface'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Watch History</span>
          <span className="ml-1 px-1.5 py-0.5 text-[10px] bg-black/40 rounded-full">
            {watchHistory.length}
          </span>
        </button>
      </div>

      {/* Tab Contents */}
      <div>
        {activeTab === 'liked' && (
          likedVideos.length === 0 ? (
            <div className="py-20 text-center bg-card border border-surfaceBorder rounded-3xl space-y-2">
              <ThumbsUp className="w-10 h-10 text-gray-600 mx-auto" />
              <h3 className="text-sm font-bold text-gray-300">No liked videos yet</h3>
              <p className="text-xs text-gray-500">Tap the like button on any video to add it here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {likedVideos.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          )
        )}

        {activeTab === 'saved' && (
          savedVideos.length === 0 ? (
            <div className="py-20 text-center bg-card border border-surfaceBorder rounded-3xl space-y-2">
              <Bookmark className="w-10 h-10 text-gray-600 mx-auto" />
              <h3 className="text-sm font-bold text-gray-300">No saved videos</h3>
              <p className="text-xs text-gray-500">Save videos from the feed to watch them later.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedVideos.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          )
        )}

        {activeTab === 'history' && (
          watchHistory.length === 0 ? (
            <div className="py-20 text-center bg-card border border-surfaceBorder rounded-3xl space-y-2">
              <Clock className="w-10 h-10 text-gray-600 mx-auto" />
              <h3 className="text-sm font-bold text-gray-300">Watch history is empty</h3>
              <p className="text-xs text-gray-500">Videos you play will automatically appear here.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {watchHistory.map((item, idx) => (
                <div key={idx} className="relative">
                  <VideoCard video={item.video} layout="horizontal" />
                  <span className="absolute top-2 right-4 text-[10px] text-gray-500 font-mono">
                    Watched {formatTimeAgo(item.watchedAt)}
                  </span>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
};
