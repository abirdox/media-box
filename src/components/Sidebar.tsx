import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X, FileImage, FileVideo, FileAudio, FileText, Settings } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  closeSidebar: () => void;
}

const Sidebar = ({ isOpen, closeSidebar }: SidebarProps) => {
  const location = useLocation();

  // Close sidebar when route changes on mobile
  useEffect(() => {
    closeSidebar();
  }, [location.pathname]);

  return (
    <>
      {/* Mobile sidebar overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-gray-600 bg-opacity-75 z-20 md:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed md:sticky top-0 md:top-16 bottom-0 left-0 md:h-[calc(100vh-4rem)] w-64 bg-white border-r border-gray-200
          transform transition-transform duration-300 ease-in-out z-30 md:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="h-16 border-b border-gray-200 flex items-center justify-between px-4 md:hidden">
          <Link to="/" className="flex items-center">
            <div className="w-8 h-8 rounded bg-indigo-600 flex items-center justify-center mr-2">
              {/* <Settings className="w-5 h-5 text-white" /> */}
              <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
                <rect width="64" height="64" fill="#463dd9" rx="10" />
                <rect x="12" y="12" width="40" height="40" fill="none" stroke="white" stroke-width="6" rx="4" />
                <path d="M24 40l8-10 8 10H24z" fill="white" stroke="white" stroke-width="2" />
              </svg>
            </div>
            <span className="text-xl font-bold text-gray-900">Media Box</span>
          </Link>
          <button
            type="button"
            className="inline-flex items-center justify-center p-2 rounded-md text-gray-500 hover:text-indigo-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
            onClick={closeSidebar}
          >
            <span className="sr-only">Close sidebar</span>
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        <nav className="p-4 space-y-8 overflow-y-auto h-full">
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Image Tools
            </h3>
            <div className="mt-2 space-y-1">
              <Link
                to="/image-tools?tool=resize"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                Resize
              </Link>
              <Link
                to="/image-tools?tool=crop"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                Crop
              </Link>
              <Link
                to="/image-tools?tool=convert"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                Format Conversion
              </Link>
              <Link
                to="/image-tools?tool=compress"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                Compression
              </Link>
              <Link
                to="/image-tools?tool=filters"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                Filters & Effects
              </Link>
              <Link
                to="/image-tools?tool=watermark"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                Watermark
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Video Tools
            </h3>
            <div className="mt-2 space-y-1">
              {/* <Link
                to="/video-tools?tool=trim"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                Trim Video
              </Link> */}
              <Link
                to="/video-tools?tool=extract"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                Extract Frames
              </Link>
              {/* <Link
                to="/video-tools?tool=overlay"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                Add Overlays
              </Link> */}
              {/* <Link
                to="/video-tools?tool=speed"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                Change Speed
              </Link> */}
              <Link
                to="/video-tools?tool=audio"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                To Audio
              </Link>
              <Link
                to="/video-tools?tool=player"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                Video Player
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Audio Tools
            </h3>
            <div className="mt-2 space-y-1">
              <Link
                to="/audio-tools?tool=trim"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                Trim & Split
              </Link>
              <Link
                to="/audio-tools?tool=volume"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                Adjust Volume
              </Link>
              <Link
                to="/audio-tools?tool=speed"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                Playback Speed
              </Link>
              <Link
                to="/audio-tools?tool=record"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                Record Audio
              </Link>
              <Link
                to="/audio-tools?tool=visualizer"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                Audio Visualizer
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Document Tools
            </h3>
            <div className="mt-2 space-y-1">
              <Link
                to="/document-tools?tool=ocr"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                OCR
              </Link>
              <Link
                to="/document-tools?tool=viewer"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                PDF Viewer
              </Link>
              <Link
                to="/document-tools?tool=watermark"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                PDF Watermark
              </Link>
              <Link
                to="/document-tools?tool=split"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                PDF Split/Merge
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Utilities
            </h3>
            <div className="mt-2 space-y-1">
              <Link
                to="/utilities?tool=metadata"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                File Metadata
              </Link>
              <Link
                to="/utilities?tool=base64"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                Base64 Encoder/Decoder
              </Link>
              <Link
                to="/utilities?tool=encrypt"
                className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
              >
                File Encryption
              </Link>
            </div>
          </div>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;