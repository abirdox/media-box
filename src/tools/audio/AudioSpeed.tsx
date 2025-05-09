import React, { useState, useRef } from 'react';
import { Play, Download } from 'lucide-react';
import { apiUrl } from '../../config';

interface AudioSpeedProps {
  file: File;
  audioPreview: string | null;
}

const AudioSpeed = ({ file, audioPreview }: AudioSpeedProps) => {
  const [speed, setSpeed] = useState<number>(1);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processedAudio, setProcessedAudio] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const speeds = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
    if (audioRef.current) {
      audioRef.current.playbackRate = newSpeed;
    }
  };

  const processAudio = async () => {
    if (!file) return;

    setIsProcessing(true);
    setProcessedAudio(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('speed', speed.toString());

      const response = await fetch(`${apiUrl}/media/audio-speed`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to process audio');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setProcessedAudio(url);
    } catch (error) {
      console.error('Error processing audio:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadAudio = () => {
    if (!processedAudio) return;

    const link = document.createElement('a');
    link.href = processedAudio;
    link.download = `speed-${speed}x-${file.name}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="mb-4">
          <audio
            ref={audioRef}
            src={audioPreview || undefined}
            controls
            className="w-full"
          />
        </div>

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
                  className={`px-3 py-2 text-sm font-medium rounded-md ${speed === s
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
            onClick={processAudio}
            disabled={isProcessing}
            className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <Play className="w-4 h-4 mr-2" />
            {isProcessing ? 'Processing...' : 'Process Audio'}
          </button>
        </div>
      </div>

      {processedAudio && (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Processed Audio</h3>
          <audio
            src={processedAudio}
            controls
            className="w-full mb-4"
          />
          <button
            onClick={downloadAudio}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </button>
        </div>
      )}
    </div>
  );
};

export default AudioSpeed;
