import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Compass,
  UploadCloud,
  ThumbsUp,
  Code2,
  Clapperboard,
  Layers,
  Sparkles,
  Gamepad2,
  Tv,
} from 'lucide-react';
import { useVideos } from '../../context/VideoContext';

interface SidebarProps {
  isOpen: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onCloseMobile }) => {
  const { setSelectedCategory, videos } = useVideos();

  const mainLinks = [
    { name: 'Home', icon: Home, path: '/' },
    { name: 'Explore', icon: Compass, path: '/explore' },
    { name: 'Creator Studio', icon: UploadCloud, path: '/dashboard', badge: 'New' },
    { name: 'Library & Likes', icon: ThumbsUp, path: '/library' },
  ];

  const categoryShortcuts = [
    { name: 'Tech & Code', icon: Code2, id: 'tech' },
    { name: 'Cinematography', icon: Clapperboard, id: 'cinematic' },
    { name: '3D & Animation', icon: Layers, id: '3d' },
    { name: 'Gaming', icon: Gamepad2, id: 'gaming' },
    { name: 'AI & Tools', icon: Sparkles, id: 'ai' },
  ];

  // Extract unique active creators from videos
  const activeCreators = Array.from(
    new Map(
      videos
        .filter(v => v.user)
        .map(v => [v.user!.username, v.user!])
    ).values()
  ).slice(0, 4);

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-16 left-0 bottom-0 z-30 bg-background/95 lg:bg-transparent border-r border-surfaceBorder transition-all duration-300 flex flex-col justify-between overflow-y-auto px-3 py-4 ${
          isOpen ? 'w-64 translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-20'
        }`}
      >
        <div className="space-y-6">
          {/* Main Navigation */}
          <div className="space-y-1">
            {mainLinks.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                    isActive
                      ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30'
                      : 'text-gray-400 hover:text-white hover:bg-surface'
                  }`
                }
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                <span className={`truncate ${!isOpen && 'lg:hidden'}`}>
                  {item.name}
                </span>
                {item.badge && isOpen && (
                  <span className="ml-auto text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-gradient-to-r from-pink-500 to-primary-500 text-white">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>

          {/* Categories Quick Access */}
          <div className="pt-4 border-t border-surfaceBorder">
            <p className={`px-3 mb-2 text-[11px] uppercase tracking-wider font-bold text-gray-500 ${!isOpen && 'lg:hidden'}`}>
              Explore
            </p>
            <div className="space-y-1">
              {categoryShortcuts.map((cat) => (
                <NavLink
                  key={cat.id}
                  to={`/explore?category=${cat.id}`}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    if (onCloseMobile) onCloseMobile();
                  }}
                  className="flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-medium text-gray-400 hover:text-white hover:bg-surface transition-colors"
                >
                  <cat.icon className="w-4 h-4 text-primary-400 flex-shrink-0" />
                  <span className={`truncate ${!isOpen && 'lg:hidden'}`}>
                    {cat.name}
                  </span>
                </NavLink>
              ))}
            </div>
          </div>

          {/* Active Creators (from live database) */}
          {activeCreators.length > 0 && (
            <div className="pt-4 border-t border-surfaceBorder">
              <p className={`px-3 mb-2 text-[11px] uppercase tracking-wider font-bold text-gray-500 ${!isOpen && 'lg:hidden'}`}>
                Active Creators
              </p>
              <div className="space-y-1.5">
                {activeCreators.map((user) => (
                  <NavLink
                    key={user.id}
                    to={`/channel/${user.username}`}
                    onClick={onCloseMobile}
                    className="flex items-center space-x-3 px-3 py-1.5 rounded-xl text-xs text-gray-400 hover:text-white hover:bg-surface transition-colors group"
                  >
                    <img
                      src={user.avatar_url}
                      alt={user.full_name}
                      className="w-6 h-6 rounded-full object-cover border border-white/10"
                    />
                    <div className={`flex flex-col min-w-0 ${!isOpen && 'lg:hidden'}`}>
                      <span className="text-gray-200 truncate font-medium group-hover:text-primary-300">
                        {user.full_name}
                      </span>
                      <span className="text-[10px] text-gray-500 truncate">
                        @{user.username}
                      </span>
                    </div>
                  </NavLink>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer info (when open) */}
        {isOpen && (
          <div className="pt-4 border-t border-surfaceBorder text-[11px] text-gray-500 px-3 space-y-1">
            <p className="font-semibold text-gray-400">StreamVibe Video Studio</p>
            <p>Supabase PostgreSQL Live</p>
          </div>
        )}
      </aside>
    </>
  );
};
