import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Fixed Top Bar */}
      <div className="fixed top-0 left-0 right-0 z-10 h-16 bg-white shadow">
        <Header toggleSidebar={toggleSidebar} />
      </div>

      {/* Main Content Area below Header */}
      <div className="flex flex-1 pt-16 overflow-hidden">
        {/* Sidebar */}
        <Sidebar isOpen={sidebarOpen} closeSidebar={() => setSidebarOpen(false)} />

        {/* Main Content Scrollable */}
        <div className="flex-1 flex flex-col overflow-hidden bg-gray-100">
          <div className="flex-1 overflow-y-auto p-4">
            <Outlet />
          </div>
          <div className="bg-white p-4">
            <Footer />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
