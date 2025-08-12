import React from 'react';
import { Link } from 'react-router-dom';
import {
  Menu,
  FileImage,
  FileVideo,
  FileAudio,
  FileText,
  Settings,
} from 'lucide-react';

interface HeaderProps {
  toggleSidebar: () => void;
}

const Header = ({ toggleSidebar }: HeaderProps) => {
  return (
    <div className="w-full h-16 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-full px-4 sm:px-6 lg:px-8 h-full">
        <div className="flex justify-between items-center h-full">
          {/* Left: Logo and Toggle */}
          <div className="flex items-center space-x-4">
            {/* Mobile Sidebar Toggle */}
            <button
              type="button"
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-500 hover:text-indigo-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 md:hidden"
              onClick={toggleSidebar}
            >
              <span className="sr-only">Open sidebar</span>
              <Menu className="h-6 w-6" aria-hidden="true" />
            </button>

            {/* Logo and Title */}
            <Link to="/" className="flex items-center">
              <div className="w-8 h-8 rounded bg-indigo-600 flex items-center justify-center mr-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
                  <rect width="64" height="64" fill="#463dd9" rx="10" />
                  <rect x="12" y="12" width="40" height="40" fill="none" stroke="white" strokeWidth="6" rx="4" />
                  <path d="M24 40l8-10 8 10H24z" fill="white" stroke="white" strokeWidth="2" />
                </svg>
              </div>
              <span className="text-xl font-bold text-gray-900">Media Box</span>
            </Link>
              <a  href="https://cryptdox.com/" target="_blank" className="text-xs bg-indigo-100 text-indigo-800 py-0.5 px-2 rounded-full ml-2 font-medium">by CryptDox</a>
          </div>

          {/* Right: Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            <Link
              to="/image-tools"
              className="px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:text-indigo-600 hover:bg-gray-100 flex items-center"
            >
              <FileImage className="w-4 h-4 mr-1" />
              Images
            </Link>
            <Link
              to="/video-tools"
              className="px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:text-indigo-600 hover:bg-gray-100 flex items-center"
            >
              <FileVideo className="w-4 h-4 mr-1" />
              Videos
            </Link>
            <Link
              to="/audio-tools"
              className="px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:text-indigo-600 hover:bg-gray-100 flex items-center"
            >
              <FileAudio className="w-4 h-4 mr-1" />
              Audio
            </Link>
            <Link
              to="/document-tools"
              className="px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:text-indigo-600 hover:bg-gray-100 flex items-center"
            >
              <FileText className="w-4 h-4 mr-1" />
              Documents
            </Link>
            <Link
              to="/utilities"
              className="px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:text-indigo-600 hover:bg-gray-100 flex items-center"
            >
              <Settings className="w-4 h-4 mr-1" />
              Utilities
            </Link>
          </nav>
        </div>
      </div>
    </div>
  );
};

export default Header;
