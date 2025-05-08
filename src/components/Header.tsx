import React from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, FileImage, FileVideo, FileAudio, FileText, Settings } from 'lucide-react';

interface HeaderProps {
  toggleSidebar: () => void;
}

const Header = ({ toggleSidebar }: HeaderProps) => {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <button
              type="button"
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-500 hover:text-indigo-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 md:hidden"
              onClick={toggleSidebar}
            >
              <span className="sr-only">Open sidebar</span>
              <Menu className="h-6 w-6" aria-hidden="true" />
            </button>
            
            <Link to="/" className="flex items-center">
              <div className="w-8 h-8 rounded bg-indigo-600 flex items-center justify-center mr-2">
                <Settings className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">Media Box</span>
              <span className="text-xs bg-indigo-100 text-indigo-800 py-0.5 px-2 rounded-full ml-2 font-medium">by AbDox</span>
            </Link>
          </div>
          
          <div className="hidden md:flex items-center space-x-1">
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
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;