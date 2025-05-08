import React from 'react';
import { FileImage, FileVideo, FileAudio, FileText, Settings, Zap } from 'lucide-react';
import ToolCard from '../components/ToolCard';

const HomePage = () => {
  return (
    <div>
      <section className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-8 md:p-12 text-white mb-12">
        <div className="max-w-3xl">
          <h1 className="text-3xl md:text-4xl font-bold">
            Privacy-focused media tools in your browser
          </h1>
          <p className="mt-4 text-indigo-100 text-lg">
            Media Box provides browser-based tools for working with images, videos, audio, and documents - 
            no uploads required. Your files stay on your device, ensuring complete privacy.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <a href="#tools" className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-indigo-700 bg-white hover:bg-indigo-50">
              Explore Tools
            </a>
            <a href="#features" className="inline-flex items-center justify-center px-5 py-3 border border-white text-base font-medium rounded-md text-white hover:bg-indigo-700">
              Learn More
            </a>
          </div>
        </div>
      </section>
      
      <section id="tools" className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Media Tools</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <ToolCard
            title="Image Tools"
            description="Resize, crop, convert formats, apply filters, and more."
            icon={<FileImage className="w-6 h-6 text-indigo-600" />}
            to="/image-tools"
            bgColor="bg-blue-50"
          />
          <ToolCard
            title="Video Tools"
            description="Trim videos, extract frames, add overlays, and adjust playback."
            icon={<FileVideo className="w-6 h-6 text-indigo-600" />}
            to="/video-tools"
            bgColor="bg-purple-50"
          />
          <ToolCard
            title="Audio Tools"
            description="Trim audio, adjust volume, control playback speed, and record."
            icon={<FileAudio className="w-6 h-6 text-indigo-600" />}
            to="/audio-tools"
            bgColor="bg-green-50"
          />
          <ToolCard
            title="Document Tools"
            description="Extract text with OCR, view PDFs, add watermarks, merge and split."
            icon={<FileText className="w-6 h-6 text-indigo-600" />}
            to="/document-tools"
            bgColor="bg-yellow-50"
          />
          <ToolCard
            title="Utilities"
            description="View file metadata, encode/decode Base64, encrypt files."
            icon={<Settings className="w-6 h-6 text-indigo-600" />}
            to="/utilities"
            bgColor="bg-red-50"
          />
          <ToolCard
            title="All Tools"
            description="Browse the complete collection of Media Box tools."
            icon={<Zap className="w-6 h-6 text-indigo-600" />}
            to="/all-tools"
            bgColor="bg-indigo-50"
          />
        </div>
      </section>
      
      <section id="features" className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Key Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">100% Private</h3>
            <p className="mt-2 text-sm text-gray-500">
              All processing happens locally in your browser. Your files never leave your device.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Fast Processing</h3>
            <p className="mt-2 text-sm text-gray-500">
              Leverages modern browser capabilities for quick and efficient media processing.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">No Installation</h3>
            <p className="mt-2 text-sm text-gray-500">
              Works directly in your browser without downloading or installing any software.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Works Offline</h3>
            <p className="mt-2 text-sm text-gray-500">
              Once loaded, most tools work without an internet connection.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Multiple Formats</h3>
            <p className="mt-2 text-sm text-gray-500">
              Support for a wide range of image, video, audio, and document formats.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Responsive Design</h3>
            <p className="mt-2 text-sm text-gray-500">
              Works on desktop, tablet, and mobile devices with an adaptive interface.
            </p>
          </div>
        </div>
      </section>
      
      <section className="mb-12">
        <div className="bg-gradient-to-r from-teal-500 to-teal-600 rounded-2xl p-8 md:p-12 text-white">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold">
              Ready to transform your media files?
            </h2>
            <p className="mt-4 text-teal-100 text-lg">
              No account required. No uploading to servers. Just drag, drop, and transform.
            </p>
            <div className="mt-6">
              <a href="#tools" className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-teal-700 bg-white hover:bg-teal-50">
                Get Started Now
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;