import React, { useState, useEffect, useRef } from 'react';
import { Scissors, Play, Download } from 'lucide-react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile } from '@ffmpeg/util';

interface VideoTrimProps {
  file: File;
  videoPreview: string | null;
}

const VideoTrim = ({ file, videoPreview }: VideoTrimProps) => {
  const [startTime, setStartTime] = useState<number>(0);
  const [endTime, setEndTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processedVideo, setProcessedVideo] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const ffmpegRef = useRef(new FFmpeg());
  
  useEffect(() => {
    if (videoRef.current && videoPreview) {
      videoRef.current.addEventListener('loadedmetadata', () => {
        if (videoRef.current) {
          const videoDuration = videoRef.current.duration;
          setDuration(videoDuration);
          setEndTime(videoDuration);
        }
      });
    }
  }, [videoPreview]);

  useEffect(() => {
    // Load FFmpeg
    const loadFFmpeg = async () => {
      const ffmpeg = ffmpegRef.current;
      if (!ffmpeg.loaded) {
        await ffmpeg.load();
      }
    };
    loadFFmpeg();
  }, []);
  
  const formatTime = (time: number): string => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };
  
  const handleStartTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newStartTime = parseFloat(e.target.value);
    if (newStartTime < endTime) {
      setStartTime(newStartTime);
      if (videoRef.current) {
        videoRef.current.currentTime = newStartTime;
      }
    }
  };
  
  const handleEndTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newEndTime = parseFloat(e.target.value);
    if (newEndTime > startTime) {
      setEndTime(newEndTime);
      if (videoRef.current) {
        videoRef.current.currentTime = newEndTime;
      }
    }
  };
  
  const seekToTime = (time: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
    }
  };
  
  const trimVideo = async () => {
    if (!videoPreview || !videoRef.current || !file) return;
    
    setIsProcessing(true);
    setProgress(0);
    
    try {
      const ffmpeg = ffmpegRef.current;
      
      // Write input file to memory
      await ffmpeg.writeFile('input.mp4', await fetchFile(file));
      
      // Set up progress tracking
      ffmpeg.on('progress', ({ progress }) => {
        setProgress(Math.round(progress * 100));
      });
      
      // Execute FFmpeg command
      const duration = endTime - startTime;
      await ffmpeg.exec([
        '-i', 'input.mp4',
        '-ss', startTime.toString(),
        '-t', duration.toString(),
        '-c:v', 'copy',
        '-c:a', 'copy',
        'output.mp4'
      ]);
      
      // Read the output file
      const data = await ffmpeg.readFile('output.mp4');
      const blob = new Blob([data], { type: 'video/mp4' });
      const url = URL.createObjectURL(blob);
      
      setProcessedVideo(url);
      setProgress(100);
    } catch (error) {
      console.error('Error trimming video:', error);
    } finally {
      setIsProcessing(false);
    }
  };
  
  const downloadVideo = () => {
    if (!processedVideo) return;
    
    const link = document.createElement('a');
    link.href = processedVideo;
    link.download = `trimmed-${file.name}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Original Video</h2>
        {videoPreview && (
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-black">
            <video 
              ref={videoRef}
              src={videoPreview} 
              className="w-full aspect-video" 
              controls
            />
            <div className="p-3 border-t border-gray-200 bg-white">
              <p className="text-sm text-gray-500">
                Duration: {formatTime(duration)}
              </p>
            </div>
          </div>
        )}
        
        <div className="mt-6">
          <h3 className="text-md font-medium text-gray-900 mb-3">Trim Settings</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <label 
                  htmlFor="startTime" 
                  className="block text-sm font-medium text-gray-700"
                >
                  Start Time: {formatTime(startTime)}
                </label>
                <button
                  type="button"
                  onClick={() => seekToTime(startTime)}
                  className="text-xs text-indigo-600 hover:text-indigo-500 flex items-center"
                >
                  <Play className="w-3 h-3 mr-1" />
                  Preview
                </button>
              </div>
              <input
                type="range"
                id="startTime"
                min="0"
                max={duration}
                step="0.1"
                value={startTime}
                onChange={handleStartTimeChange}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            
            <div>
              <div className="flex justify-between mb-1">
                <label 
                  htmlFor="endTime" 
                  className="block text-sm font-medium text-gray-700"
                >
                  End Time: {formatTime(endTime)}
                </label>
                <button
                  type="button"
                  onClick={() => seekToTime(endTime)}
                  className="text-xs text-indigo-600 hover:text-indigo-500 flex items-center"
                >
                  <Play className="w-3 h-3 mr-1" />
                  Preview
                </button>
              </div>
              <input
                type="range"
                id="endTime"
                min="0"
                max={duration}
                step="0.1"
                value={endTime}
                onChange={handleEndTimeChange}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            
            <div className="pt-2">
              <p className="text-sm text-gray-500">
                Selected duration: {formatTime(endTime - startTime)}
              </p>
            </div>
            
            <button
              type="button"
              onClick={trimVideo}
              disabled={isProcessing}
              className="w-full mt-2 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              <Scissors className="w-4 h-4 mr-2" />
              {isProcessing ? `Processing (${progress}%)` : 'Trim Video'}
            </button>
          </div>
        </div>
      </div>
      
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Trimmed Video Preview</h2>
        {processedVideo ? (
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-black">
            <video 
              src={processedVideo} 
              className="w-full aspect-video" 
              controls
            />
            <div className="p-3 border-t border-gray-200 bg-white">
              <p className="text-sm text-gray-500">
                New duration: {formatTime(endTime - startTime)}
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
            <p className="text-gray-400">Trim the video to see preview</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoTrim;