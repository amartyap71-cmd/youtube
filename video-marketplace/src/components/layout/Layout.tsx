import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

export const Layout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  
  // Collapse sidebar slightly or handle watch page layout
  const isWatchPage = location.pathname.startsWith('/watch/');

  return (
    <div className="min-h-screen bg-background text-gray-100 flex flex-col">
      {/* Top Navbar */}
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

      <div className="flex flex-1 relative">
        {/* Collapsible Sidebar */}
        <Sidebar
          isOpen={sidebarOpen}
          onCloseMobile={() => setSidebarOpen(false)}
        />

        {/* Main Content Area */}
        <main
          className={`flex-1 transition-all duration-300 min-h-[calc(100vh-4rem)] p-4 sm:p-6 lg:p-8 ${
            sidebarOpen ? 'lg:ml-64' : 'lg:ml-20'
          } ${isWatchPage ? 'max-w-[1700px] mx-auto' : 'max-w-7xl mx-auto w-full'}`}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};
