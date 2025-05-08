import React, { useState, useRef } from 'react';
import { Play, Download } from 'lucide-react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile } from '@ffmpeg/util';

interface AudioSpeedProps {
  file: File;
  audioPreview: string | null;
}

const AudioSpeed = ({ file, audioPreview }: AudioSpeedProps) => {
  const [speed, setSpeed] = useState<number>(1);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processedAudio, setProcessedAudio] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const ffmpegRef = useRef(new FFmpeg());

  const speeds = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
    if (audioRef.current) {
      audioRef.current.playbackRate = newSpeed;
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
      
      // Execute FFmpeg command to change speed
      // Using atempo filter, which supports 0.5 to 2.0
      // For values outside this range, we chain multiple atempo filters
      let filterComplex = '';
      let tempSpeed = speed;
      
      while (tempSpeed < 0.5) {
        filterComplex += 'atempo=0.5,';
        tempSpeed /= 0.5;
      }
      while (tempSpeed > 2.0) {
        filterComplex += 'atempo=2.0,';
        tempSpeed /= 2.0;
      }
      filterComplex += `atempo=${tempSpeed}`;
      
      await ffmpeg.exec([
        '-i', 'input',
        '-filter:a', filterComplex,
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
            onClick={processAudio}
            disabled={isProcessing}
            className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <Play className="w-4 h-4 mr-2" />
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

export default AudioSpeed;