import React, { useState, useRef } from 'react';
import { Play, Download } from 'lucide-react';
import { apiUrl } from '../../config';

interface VideoSpeedProps {
  file: File;
  videoPreview: string | null;
}

const VideoSpeed: React.FC<VideoSpeedProps> = ({ file, videoPreview }) => {
  const [speed, setSpeed] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedVideo, setProcessedVideo] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const speeds = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
    if (videoRef.current) {
      videoRef.current.playbackRate = newSpeed;
    }
  };

  const processVideo = async () => {
    setIsProcessing(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('speed', speed.toString());

    try {
      const response = await fetch(`${apiUrl}/media/speed`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Failed to process video');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setProcessedVideo(url);
    } catch (error) {
      console.error('Error processing video:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadVideo = () => {
    if (!processedVideo) return;
    const link = document.createElement('a');
    link.href = processedVideo;
    link.download = `speed-${speed}x-${file.name}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Speed Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Playback Speed
              </label>
              <div className="grid grid-cols-4 gap-2">
                {speeds.map(s => (
                  <button
                    key={s}
                    onClick={() => handleSpeedChange(s)}
                    className={`px-3 py-2 text-sm font-medium rounded-md ${
                      speed === s
                        ? 'bg-indigo-100 text-indigo-700 border border-indigo-300'
                        : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={processVideo}
              disabled={isProcessing}
              className="w-full mt-4 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              <Play className="w-4 h-4 mr-2" />
              {isProcessing ? 'Processing...' : 'Process Video'}
            </button>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Preview</h2>
        {processedVideo ? (
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-black">
            <video
              ref={videoRef}
              src={processedVideo}
              controls
              className="w-full aspect-video"
            />
            <div className="p-3 border-t border-gray-200 bg-white">
              <p className="text-sm text-gray-500">
                Playback speed: {speed}x
              </p>
              <button
                type="button"
                onClick={downloadVideo}
                className="mt-3 inline-flex items-center px-3 py-1.5 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <Download className="w-4 h-4 mr-1" />
                Download
              </button>
            </div>
          </div>
        ) : (
          <div className="border border-gray-200 rounded-lg bg-gray-50 flex items-center justify-center h-[400px]">
            <p className="text-gray-400">Process the video to see preview</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoSpeed;
