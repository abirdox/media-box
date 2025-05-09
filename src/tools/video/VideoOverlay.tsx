import React, { useState } from 'react';
import { Type, Image as ImageIcon } from 'lucide-react';
import { apiUrl } from '../../config';

interface VideoOverlayProps {
  file: File;
  videoPreview: string | null;
}
const VideoOverlay: React.FC<VideoOverlayProps> = ({ file, videoPreview }) => {
  const [overlayType, setOverlayType] = useState<'text' | 'image'>('text');
  const [overlayText, setOverlayText] = useState('');
  const [overlayImage, setOverlayImage] = useState<File | null>(null);
  const [positionX, setPositionX] = useState(50);
  const [positionY, setPositionY] = useState(50);
  const [opacity, setOpacity] = useState(100);
  const [size, setSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [isLoading, setIsLoading] = useState(false);

  const handleOverlaySubmit = async () => {
    if (overlayType === 'text' && !overlayText) return alert('Please enter overlay text.');
    if (overlayType === 'image' && !overlayImage) return alert('Please select an overlay image.');

    setIsLoading(true);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', overlayType);
    formData.append('x', positionX.toString());
    formData.append('y', positionY.toString());
    formData.append('opacity', opacity.toString());
    formData.append('size', size);

    if (overlayType === 'text') {
      formData.append('text', overlayText);
    } else if (overlayImage) {
      formData.append('image', overlayImage);  // Ensure this field name matches backend
    }

    try {
      const response = await fetch(`${apiUrl}/media/overlay`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Failed to overlay video.');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'overlayed-video.mp4';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (error) {
      console.error('Error overlaying video:', error);
      alert('Something went wrong. Check console for details.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Original Video</h2>
          {videoPreview && (
            <div className="border border-gray-200 rounded-lg overflow-hidden bg-black">
              <video src={videoPreview} controls className="w-full aspect-video" />
            </div>
          )}
        </div>

        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Overlay Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Overlay Type</label>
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

            {/* Text or Image Input */}
            {overlayType === 'text' ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Overlay Text</label>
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Overlay Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setOverlayImage(e.target.files?.[0] || null)}
                  className="w-full"
                />
              </div>
            )}

            {/* Size Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Overlay Size</label>
              <select
                value={size}
                onChange={(e) => setSize(e.target.value as 'small' | 'medium' | 'large')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>

            {/* Position X */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Position X</label>
              <input
                type="range"
                min="0"
                max="100"
                value={positionX}
                onChange={(e) => setPositionX(parseInt(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between">
                <span>Left</span>
                <span>Right</span>
              </div>
            </div>

            {/* Position Y */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Position Y</label>
              <input
                type="range"
                min="0"
                max="100"
                value={positionY}
                onChange={(e) => setPositionY(parseInt(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between">
                <span>Top</span>
                <span>Bottom</span>
              </div>
            </div>

            {/* Opacity */}
            <div>
              <label htmlFor="opacity" className="flex justify-between text-sm font-medium text-gray-700 mb-1">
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

            {/* Submit Button */}
            <button
              type="button"
              onClick={handleOverlaySubmit}
              disabled={isLoading}
              className="w-full mt-4 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {isLoading ? 'Processing...' : 'Add Overlay'}
            </button>
          </div>
        </div>
      </div>

      {/* Video Preview */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Preview</h2>
        {videoPreview ? (
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-black relative">
            <div className="relative w-full aspect-video">
              <video src={videoPreview} controls className="w-full aspect-video" />
              {overlayType === 'text' && overlayText && (
                <div
                  className="absolute"
                  style={{
                    left: `${positionX}%`,
                    top: `${positionY}%`,
                    transform: 'translate(-50%, -50%)',
                    opacity: opacity / 100,
                  }}
                >
                  <span className={`font-bold text-white mix-blend-overlay ${
                    size === 'small' ? 'text-2xl' :
                    size === 'large' ? 'text-5xl' : 'text-4xl'
                  }`}>
                    {overlayText}
                  </span>
                </div>
              )}
              {overlayType === 'image' && overlayImage && (
                <div
                  className="absolute"
                  style={{
                    left: `${positionX}%`,
                    top: `${positionY}%`,
                    transform: 'translate(-50%, -50%)',
                    opacity: opacity / 100,
                  }}
                >
                  <img
                    src={URL.createObjectURL(overlayImage)}
                    alt="Overlay"
                    className={`object-contain ${
                      size === 'small' ? 'w-12 h-12' :
                      size === 'large' ? 'w-32 h-32' : 'w-20 h-20'
                    }`}
                  />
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
