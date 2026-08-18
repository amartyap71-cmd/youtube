import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  PlusCircle,
  Menu,
  X,
  Database,
  CheckCircle2,
  User,
  LogOut,
  LogIn,
  Sliders,
  PlaySquare,
  Compass,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useVideos } from '../../context/VideoContext';

interface NavbarProps {
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { currentUser, isSupabaseConnected, signOut, isAuthenticated } = useAuth();
  const { searchQuery, setSearchQuery } = useVideos();
  const [searchInput, setSearchInput] = useState(searchQuery);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showDbInfo, setShowDbInfo] = useState(false);
  const navigate = useNavigate();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(searchInput);
    navigate(`/explore?q=${encodeURIComponent(searchInput)}`);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setSearchQuery('');
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-nav px-4 lg:px-6 py-3 flex items-center justify-between transition-all">
      {/* Left section: Sidebar toggle & Logo */}
      <div className="flex items-center space-x-3 sm:space-x-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-surface transition-colors focus:outline-none"
          title="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link to="/" className="flex items-center space-x-2 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-600 via-indigo-500 to-pink-500 flex items-center justify-center shadow-lg shadow-primary-500/20 group-hover:scale-105 transition-transform">
            <PlaySquare className="w-5 h-5 text-white fill-white/20" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-white via-gray-100 to-primary-300 bg-clip-text text-transparent">
              Stream<span className="text-primary-400">Vibe</span>
            </span>
          </div>
        </Link>
      </div>

      {/* Middle section: Search bar */}
      <div className="flex-1 max-w-xl mx-4 hidden md:block">
        <form onSubmit={handleSearchSubmit} className="relative">
          <div className="relative flex items-center">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search videos, creators, tags..."
              className="w-full bg-surface/80 text-gray-200 placeholder-gray-500 text-sm rounded-full pl-11 pr-10 py-2.5 border border-surfaceBorder focus:border-primary-500/80 focus:ring-2 focus:ring-primary-500/20 focus:outline-none transition-all shadow-inner"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-4 pointer-events-none" />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-3 p-1 rounded-full text-gray-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Right section: Upload, DB Status, User Profile */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        {/* Upload Button */}
        <Link
          to="/dashboard"
          className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-semibold shadow-md shadow-primary-500/20 hover:shadow-primary-500/35 transition-all transform hover:-translate-y-0.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Upload</span>
        </Link>

        {/* Backend Status Badge */}
        <div className="relative">
          <button
            onClick={() => setShowDbInfo(!showDbInfo)}
            className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              isSupabaseConnected
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-primary-500/10 text-primary-300 border-primary-500/25 hover:bg-primary-500/20'
            }`}
            title="Database Connection Status"
          >
            <Database className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">
              {isSupabaseConnected ? 'Supabase Live' : 'Database Ready'}
            </span>
          </button>

          {/* Database Info Modal / Tooltip */}
          {showDbInfo && (
            <div className="absolute right-0 mt-2 w-72 p-3.5 bg-card border border-surfaceBorder rounded-2xl shadow-2xl backdrop-blur-xl z-50 text-xs animate-scale-up">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-1.5 font-bold text-gray-200">
                  <Database className="w-4 h-4 text-primary-400" />
                  <span>Supabase Backend</span>
                </div>
                <button
                  onClick={() => setShowDbInfo(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-gray-400 leading-relaxed mb-2.5">
                {isSupabaseConnected
                  ? 'Connected live to Supabase PostgreSQL database. All video uploads, likes, and comments sync live.'
                  : 'Ready for live Supabase connection. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env or hosting environment variables.'}
              </p>
              <div className="p-2 rounded-xl bg-surface border border-white/5 flex items-center space-x-2 text-[11px] text-gray-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Uploads & Video Player Active</span>
              </div>
            </div>
          )}
        </div>

        {/* User Profile / Menu */}
        {isAuthenticated && currentUser ? (
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center space-x-2 p-1 rounded-full hover:ring-2 hover:ring-primary-500/50 transition-all focus:outline-none"
            >
              <img
                src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                alt={currentUser.full_name || 'User'}
                className="w-8 h-8 rounded-full object-cover border border-white/20"
              />
            </button>

            {/* Profile Dropdown */}
            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-60 bg-card border border-surfaceBorder rounded-2xl shadow-2xl p-2 z-50 animate-scale-up">
                {/* Header */}
                <div className="p-3 border-b border-surfaceBorder mb-1">
                  <p className="text-sm font-semibold text-white truncate">
                    {currentUser.full_name || 'Creator'}
                  </p>
                  <p className="text-xs text-gray-400 truncate">
                    @{currentUser.username || 'creator'}
                  </p>
                </div>

                {/* Links */}
                <div className="space-y-1 py-1">
                  <Link
                    to="/dashboard"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center space-x-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-surface rounded-xl transition-colors"
                  >
                    <Sliders className="w-4 h-4 text-primary-400" />
                    <span>Creator Studio Dashboard</span>
                  </Link>

                  <Link
                    to={`/channel/${currentUser.username || 'creator'}`}
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center space-x-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-surface rounded-xl transition-colors"
                  >
                    <User className="w-4 h-4 text-indigo-400" />
                    <span>Your Channel</span>
                  </Link>

                  <Link
                    to="/explore"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center space-x-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-surface rounded-xl transition-colors"
                  >
                    <Compass className="w-4 h-4 text-pink-400" />
                    <span>Explore Catalog</span>
                  </Link>
                </div>

                {/* Sign Out */}
                <div className="pt-2 border-t border-surfaceBorder mt-1">
                  <button
                    onClick={() => {
                      signOut();
                      setShowProfileMenu(false);
                    }}
                    className="w-full text-left flex items-center space-x-2 px-3 py-2 text-xs font-medium text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <Link
            to="/auth"
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-surface hover:bg-surfaceBorder text-gray-200 text-xs font-semibold border border-white/10 transition-colors"
          >
            <LogIn className="w-3.5 h-3.5 text-primary-400" />
            <span>Sign In</span>
          </Link>
        )}
      </div>
    </header>
  );
};
