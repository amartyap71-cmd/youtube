import React from 'react';
import { Eye, ThumbsUp, MessageSquare, Users, TrendingUp, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useVideos } from '../../context/VideoContext';
import { formatViews } from '../../lib/utils';

export const AnalyticsTab: React.FC = () => {
  const { currentUser } = useAuth();
  const { getCreatorAnalytics } = useVideos();

  const analytics = getCreatorAnalytics(currentUser?.id || 'user-alex');

  const stats = [
    {
      label: 'Total Video Views',
      value: formatViews(analytics.totalViews),
      change: '+14.8%',
      isPositive: true,
      icon: Eye,
      color: 'text-indigo-400',
      bgColor: 'bg-indigo-500/10',
    },
    {
      label: 'Total Video Likes',
      value: formatViews(analytics.totalLikes),
      change: '+22.4%',
      isPositive: true,
      icon: ThumbsUp,
      color: 'text-pink-400',
      bgColor: 'bg-pink-500/10',
    },
    {
      label: 'Community Comments',
      value: analytics.totalComments.toString(),
      change: '+8.1%',
      isPositive: true,
      icon: MessageSquare,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10',
    },
    {
      label: 'Subscribers',
      value: formatViews(analytics.subscribersCount),
      change: '+5.6%',
      isPositive: true,
      icon: Users,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className="p-5 rounded-3xl bg-card border border-surfaceBorder hover:border-primary-500/40 transition-all shadow-xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-400">{stat.label}</span>
              <div className={`p-2 rounded-xl ${stat.bgColor} ${stat.color}`}>
                <stat.icon className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-extrabold text-white tracking-tight">
                {stat.value}
              </span>
              <span className="text-xs font-bold text-emerald-400 flex items-center space-x-0.5">
                <TrendingUp className="w-3 h-3" />
                <span>{stat.change}</span>
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Weekly View Analytics Visual Chart */}
      <div className="p-6 sm:p-8 rounded-3xl bg-card border border-surfaceBorder shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-primary-400" />
              <span>Weekly Views Trajectory</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Daily audience reach and streaming activity over the past 7 days
            </p>
          </div>
          <span className="px-3 py-1 bg-surface rounded-xl text-xs text-primary-400 font-semibold border border-white/5 self-start sm:self-auto">
            Past 7 Days
          </span>
        </div>

        {/* CSS Bar Chart */}
        <div className="pt-6 pb-2">
          <div className="h-44 flex items-end justify-between gap-3 sm:gap-6 border-b border-surfaceBorder pb-3">
            {analytics.viewsByDay.map((item, idx) => {
              const maxViews = Math.max(...analytics.viewsByDay.map(d => d.views), 100);
              const heightPercent = Math.max(15, (item.views / maxViews) * 100);

              return (
                <div key={idx} className="flex-1 flex flex-col items-center group">
                  {/* Tooltip on hover */}
                  <div className="text-[11px] font-mono text-primary-300 opacity-0 group-hover:opacity-100 transition-opacity mb-2">
                    {formatViews(item.views)}
                  </div>
                  {/* Bar */}
                  <div className="w-full max-w-[48px] bg-surface rounded-t-xl overflow-hidden h-full flex items-end">
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full bg-gradient-to-t from-primary-600 via-indigo-500 to-pink-500 rounded-t-xl group-hover:brightness-125 transition-all duration-300 shadow-lg shadow-primary-500/20"
                    />
                  </div>
                  {/* Day label */}
                  <span className="text-xs text-gray-400 font-medium mt-2">
                    {item.date}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Performing Videos */}
      <div className="p-6 rounded-3xl bg-card border border-surfaceBorder shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white">Top Performing Content</h3>
        <div className="space-y-3">
          {analytics.topVideos.map((video, rank) => (
            <div
              key={video.id}
              className="flex items-center justify-between p-3 rounded-2xl bg-surface/60 border border-white/5 hover:border-primary-500/30 transition-all"
            >
              <div className="flex items-center space-x-3 min-w-0">
                <span className="w-6 text-center text-xs font-bold text-gray-500 font-mono">
                  #{rank + 1}
                </span>
                <img
                  src={video.thumbnail_url}
                  alt={video.title}
                  className="w-16 aspect-video rounded-lg object-cover flex-shrink-0"
                />
                <div className="min-w-0">
                  <h4 className="text-xs font-semibold text-gray-200 truncate max-w-sm">
                    {video.title}
                  </h4>
                  <span className="text-[11px] text-gray-400">{video.category}</span>
                </div>
              </div>

              <div className="flex items-center space-x-4 text-xs font-medium text-gray-300 flex-shrink-0 pl-3">
                <div className="flex items-center space-x-1">
                  <Eye className="w-3.5 h-3.5 text-primary-400" />
                  <span>{formatViews(video.views_count)}</span>
                </div>
                <div className="flex items-center space-x-1 hidden sm:flex">
                  <ThumbsUp className="w-3.5 h-3.5 text-pink-400" />
                  <span>{formatViews(video.likes_count)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
