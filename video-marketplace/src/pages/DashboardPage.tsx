import React, { useState } from 'react';
import {
  UploadCloud,
  Layers,
  BarChart3,
  Sliders,
  Sparkles,
  Database,
  CheckCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useVideos } from '../context/VideoContext';
import { VideoUploader } from '../components/dashboard/VideoUploader';
import { VideoManager } from '../components/dashboard/VideoManager';
import { AnalyticsTab } from '../components/dashboard/AnalyticsTab';

export const DashboardPage: React.FC = () => {
  const { currentUser, isSupabaseConnected } = useAuth();
  const { videos } = useVideos();
  const [activeTab, setActiveTab] = useState<'upload' | 'content' | 'analytics'>('upload');

  const creatorVideos = videos.filter(
    v => v.user_id === currentUser?.id || v.user?.id === currentUser?.id || v.user?.username === currentUser?.username
  );

  return (
    <div className="space-y-8 pb-16 animate-fade-in">
      {/* Dashboard Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-surface via-card to-surface border border-surfaceBorder shadow-xl">
        <div className="flex items-center space-x-4">
          <img
            src={currentUser?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
            alt={currentUser?.full_name || 'Creator'}
            className="w-14 h-14 rounded-2xl object-cover border-2 border-primary-500/40 shadow-md"
          />
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-white">
                Creator Studio
              </h1>
              <span className="px-2 py-0.5 rounded-md bg-primary-600/20 text-primary-300 text-[10px] font-bold border border-primary-500/30 uppercase">
                PRO STUDIO
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Welcome back, <span className="text-gray-200 font-semibold">{currentUser?.full_name}</span>. Upload, publish, and track your content.
            </p>
          </div>
        </div>

        {/* Status indicator */}
        <div className="flex items-center space-x-2 bg-surface/80 px-4 py-2 rounded-2xl border border-white/5 self-start md:self-auto">
          <Database className="w-4 h-4 text-primary-400" />
          <div className="text-xs">
            <span className="text-gray-400">Backend: </span>
            <span className="font-semibold text-gray-200">
              {isSupabaseConnected ? 'Supabase Database' : 'Local / Demo Mode'}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-surfaceBorder pb-3">
        <button
          onClick={() => setActiveTab('upload')}
          className={`flex items-center space-x-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'upload'
              ? 'bg-gradient-to-r from-primary-600 to-indigo-600 text-white shadow-lg shadow-primary-600/25'
              : 'text-gray-400 hover:text-white hover:bg-surface'
          }`}
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload Video</span>
        </button>

        <button
          onClick={() => setActiveTab('content')}
          className={`flex items-center space-x-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'content'
              ? 'bg-gradient-to-r from-primary-600 to-indigo-600 text-white shadow-lg shadow-primary-600/25'
              : 'text-gray-400 hover:text-white hover:bg-surface'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Content Manager</span>
          <span className="ml-1 px-1.5 py-0.5 text-[10px] bg-black/40 rounded-full">
            {creatorVideos.length || videos.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center space-x-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'analytics'
              ? 'bg-gradient-to-r from-primary-600 to-indigo-600 text-white shadow-lg shadow-primary-600/25'
              : 'text-gray-400 hover:text-white hover:bg-surface'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Analytics</span>
        </button>
      </div>

      {/* Active Tab View */}
      <div>
        {activeTab === 'upload' && (
          <VideoUploader onSuccess={() => setActiveTab('content')} />
        )}
        {activeTab === 'content' && (
          <VideoManager onNewUpload={() => setActiveTab('upload')} />
        )}
        {activeTab === 'analytics' && (
          <AnalyticsTab />
        )}
      </div>
    </div>
  );
};
