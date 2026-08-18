import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Bell, Film, Sparkles, UserCheck, Calendar, Eye } from 'lucide-react';
import { useVideos } from '../context/VideoContext';
import { MOCK_USERS } from '../lib/mockData';
import { VideoCard } from '../components/video/VideoCard';
import { formatViews } from '../lib/utils';

export const ChannelPage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const { videos, toggleSubscribe } = useVideos();
  const [activeTab, setActiveTab] = useState<'videos' | 'about'>('videos');

  // Find creator profile
  const creator =
    MOCK_USERS.find((u) => u.username.toLowerCase() === username?.toLowerCase()) ||
    videos.find((v) => v.user?.username.toLowerCase() === username?.toLowerCase())?.user ||
    MOCK_USERS[0];

  const channelVideos = videos.filter(
    (v) =>
      v.user_id === creator.id ||
      v.user?.id === creator.id ||
      v.user?.username.toLowerCase() === creator.username.toLowerCase()
  );

  const totalViews = channelVideos.reduce((acc, v) => acc + (v.views_count || 0), 0);

  return (
    <div className="space-y-6 pb-16 animate-fade-in">
      {/* Banner */}
      <div className="relative w-full h-44 sm:h-64 rounded-3xl overflow-hidden bg-surface border border-surfaceBorder">
        <img
          src={
            creator.banner_url ||
            'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1280&auto=format&fit=crop&q=80'
          }
          alt={creator.full_name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-black/30" />
      </div>

      {/* Profile Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-20 px-4 sm:px-6 relative z-10">
        <div className="flex items-end space-x-4">
          <img
            src={creator.avatar_url}
            alt={creator.full_name}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-4 border-background shadow-2xl bg-surface"
          />
          <div className="mb-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">
              {creator.full_name}
            </h1>
            <p className="text-xs text-gray-400 font-medium">
              @{creator.username} • {formatViews(creator.subscribers_count)} subscribers • {channelVideos.length} videos
            </p>
          </div>
        </div>

        {/* Subscribe Button */}
        <button
          onClick={() => toggleSubscribe(creator.id)}
          className={`px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-bold shadow-lg transition-all flex items-center space-x-2 self-start sm:self-auto mb-2 ${
            creator.is_subscribed
              ? 'bg-surface text-gray-300 border border-white/10 hover:bg-white/10'
              : 'bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 text-white shadow-primary-500/25'
          }`}
        >
          {creator.is_subscribed ? (
            <>
              <UserCheck className="w-4 h-4 text-emerald-400" />
              <span>Subscribed</span>
            </>
          ) : (
            <>
              <Bell className="w-4 h-4" />
              <span>Subscribe</span>
            </>
          )}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-4 border-b border-surfaceBorder px-2 pt-4">
        <button
          onClick={() => setActiveTab('videos')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors ${
            activeTab === 'videos'
              ? 'border-primary-500 text-primary-400'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          Videos ({channelVideos.length})
        </button>
        <button
          onClick={() => setActiveTab('about')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors ${
            activeTab === 'about'
              ? 'border-primary-500 text-primary-400'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          About & Stats
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'videos' ? (
        channelVideos.length === 0 ? (
          <div className="py-16 text-center bg-card rounded-3xl border border-surfaceBorder space-y-2">
            <Film className="w-10 h-10 text-gray-600 mx-auto" />
            <h3 className="text-sm font-bold text-gray-300">No uploads yet</h3>
            <p className="text-xs text-gray-500">This creator hasn't published any public videos yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {channelVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        )
      ) : (
        <div className="bg-card border border-surfaceBorder rounded-3xl p-6 sm:p-8 space-y-6 max-w-3xl">
          <div>
            <h3 className="text-sm font-bold text-gray-200 uppercase tracking-wider mb-2">
              Creator Bio
            </h3>
            <p className="text-sm text-gray-300 leading-relaxed">
              {creator.bio || 'Creator on StreamVibe producing high quality films, animations, and developer content.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-surfaceBorder text-xs text-gray-400">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-primary-400" />
              <span>Joined StreamVibe: January 2023</span>
            </div>
            <div className="flex items-center space-x-2">
              <Eye className="w-4 h-4 text-pink-400" />
              <span>Total Lifetime Views: {formatViews(totalViews)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
