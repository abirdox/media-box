import React, { useState } from 'react';
import { Type, Image as ImageIcon } from 'lucide-react';

interface VideoOverlayProps {
  file: File;
  videoPreview: string | null;
}

const VideoOverlay: React.FC<VideoOverlayProps> = ({ file, videoPreview }) => {
  const [overlayType, setOverlayType] = useState<'text' | 'image'>('text');
  const [overlayText, setOverlayText] = useState('');
  const [overlayImage, setOverlayImage] = useState<File | null>(null);
  const [position, setPosition] = useState('center');
  const [opacity, setOpacity] = useState(100);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Original Video</h2>
          {videoPreview && (
            <div className="border border-gray-200 rounded-lg overflow-hidden bg-black">
              <video
                src={videoPreview}
                controls
                className="w-full aspect-video"
              />
            </div>
          )}
        </div>

        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Overlay Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Overlay Type
              </label>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setOverlayType('text')}
                  className={`flex items-center px-4 py-2 rounded-md ${
                    overlayType === 'text'
                      ? 'bg-indigo-100 text-indigo-700 border border-indigo-300'
                      : 'bg-gray-100 text-gray-700 border border-gray-200'
                  }`}
                >
                  <Type className="w-4 h-4 mr-2" />
                  Text
                </button>
                <button
                  type="button"
                  onClick={() => setOverlayType('image')}
                  className={`flex items-center px-4 py-2 rounded-md ${
                    overlayType === 'image'
                      ? 'bg-indigo-100 text-indigo-700 border border-indigo-300'
                      : 'bg-gray-100 text-gray-700 border border-gray-200'
                  }`}
                >
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Image
                </button>
              </div>
            </div>

            {overlayType === 'text' ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Overlay Text
                </label>
                <input
                  type="text"
                  value={overlayText}
                  onChange={(e) => setOverlayText(e.target.value)}
                  placeholder="Enter overlay text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Overlay Image
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setOverlayImage(e.target.files?.[0] || null)}
                  className="w-full"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Position
              </label>
              <select
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="top-left">Top Left</option>
                <option value="top-center">Top Center</option>
                <option value="top-right">Top Right</option>
                <option value="center-left">Center Left</option>
                <option value="center">Center</option>
                <option value="center-right">Center Right</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="bottom-center">Bottom Center</option>
                <option value="bottom-right">Bottom Right</option>
              </select>
            </div>

            <div>
              <label 
                htmlFor="opacity"
                className="flex justify-between text-sm font-medium text-gray-700 mb-1"
              >
                <span>Opacity</span>
                <span>{opacity}%</span>
              </label>
              <input
                type="range"
                id="opacity"
                min="0"
                max="100"
                value={opacity}
                onChange={(e) => setOpacity(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <button
              type="button"
              className="w-full mt-4 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Add Overlay
            </button>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Preview</h2>
        {videoPreview ? (
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-black">
            <div className="relative">
              <video
                src={videoPreview}
                controls
                className="w-full aspect-video"
              />
              {overlayType === 'text' && overlayText && (
                <div 
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  style={{ opacity: opacity / 100 }}
                >
                  <span className="text-4xl font-bold text-white mix-blend-overlay">
                    {overlayText}
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="border border-gray-200 rounded-lg bg-gray-50 flex items-center justify-center h-[400px]">
            <p className="text-gray-400">Add an overlay to see preview</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoOverlay;