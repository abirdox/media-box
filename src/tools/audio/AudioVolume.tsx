import React, { useState, useRef } from 'react';
import { Volume2, Download } from 'lucide-react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile } from '@ffmpeg/util';

interface AudioVolumeProps {
  file: File;
  audioPreview: string | null;
}

const AudioVolume = ({ file, audioPreview }: AudioVolumeProps) => {
  const [volume, setVolume] = useState<number>(100);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processedAudio, setProcessedAudio] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const ffmpegRef = useRef(new FFmpeg());

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume / 100;
    }
  };

  const processAudio = async () => {
    if (!audioPreview || !file) return;
    
    setIsProcessing(true);
    setProgress(0);
    
    try {
      const ffmpeg = ffmpegRef.current;
      if (!ffmpeg.loaded) {
        await ffmpeg.load();
      }
      
      // Write input file to memory
      await ffmpeg.writeFile('input', await fetchFile(file));
      
      // Set up progress tracking
      ffmpeg.on('progress', ({ progress }) => {
        setProgress(Math.round(progress * 100));
      });
      
      // Execute FFmpeg command to change volume
      await ffmpeg.exec([
        '-i', 'input',
        '-filter:a', `volume=${volume/100}`,
        'output'
      ]);
      
      // Read the output file
      const data = await ffmpeg.readFile('output');
      const blob = new Blob([data], { type: file.type });
      const url = URL.createObjectURL(blob);
      
      setProcessedAudio(url);
      setProgress(100);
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
    link.download = `volume-adjusted-${file.name}`;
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
            <label 
              htmlFor="volume"
              className="flex justify-between text-sm font-medium text-gray-700 mb-1"
            >
              <span>Volume</span>
              <span>{volume}%</span>
            </label>
            <input
              type="range"
              id="volume"
              min="0"
              max="200"
              value={volume}
              onChange={(e) => handleVolumeChange(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <button
            onClick={processAudio}
            disabled={isProcessing}
            className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <Volume2 className="w-4 h-4 mr-2" />
            {isProcessing ? `Processing (${progress}%)` : 'Process Audio'}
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

export default AudioVolume;