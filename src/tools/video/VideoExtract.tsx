import React, { useState } from 'react';
import { apiUrl } from '../../config';

interface VideoExtractProps {
  file: File;
  videoPreview: string | null;
}

const VideoExtract: React.FC<VideoExtractProps> = ({ file, videoPreview }) => {
  const [interval, setInterval] = useState(1);
  const [format, setFormat] = useState('png');
  const [isLoading, setIsLoading] = useState(false);

  const handleExtract = async () => {
    setIsLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('interval', interval.toString());
    formData.append('format', format);
  
    try {
      const response = await fetch(`${apiUrl}/media/extract-frame`, {
        method: 'POST',
        body: formData,
      });
  
      if (!response.ok) {
        throw new Error('Frame extraction failed');
      }
  
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'frames.zip');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Frame extraction failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Extract Frames</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="aspect-video rounded-lg border-2 border-dashed border-gray-200 overflow-hidden">
            {videoPreview && (
              <video
                src={videoPreview}
                controls
                className="w-full h-full object-contain"
              />
            )}
          </div>
          <p className="text-sm text-gray-500 text-center">
            Video duration: Calculating...
          </p>
        </div>

        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-2">Extraction Settings</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Frame Interval (seconds)
                </label>
                <input
                  type="number"
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  value={interval}
                  onChange={(e) => setInterval(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Output Format
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                >
                  <option value="png">PNG</option>
                  <option value="jpg">JPEG</option>
                  {/* <option value="webp">WebP</option> */}
                </select>
              </div>
            </div>
          </div>

          <button
            onClick={handleExtract}
            disabled={isLoading}
            className="w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
          >
            {isLoading ? 'Extracting...' : 'Extract Frames'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoExtract;
