import React, { useState, useEffect, useRef } from 'react';
import { Scissors, Play, Download, Plus } from 'lucide-react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile } from '@ffmpeg/util';

interface AudioTrimProps {
  file: File;
  audioPreview: string | null;
}

interface TrimSegment {
  id: string;
  startTime: number;
  endTime: number;
  name: string;
}

const AudioTrim = ({ file, audioPreview }: AudioTrimProps) => {
  const [segments, setSegments] = useState<TrimSegment[]>([
    { id: '1', startTime: 0, endTime: 0, name: 'Segment 1' }
  ]);
  const [duration, setDuration] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [processedSegments, setProcessedSegments] = useState<Map<string, string>>(new Map());
  const audioRef = useRef<HTMLAudioElement>(null);
  const ffmpegRef = useRef(new FFmpeg());
  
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
  
  useEffect(() => {
    if (audioRef.current && audioPreview) {
      audioRef.current.addEventListener('loadedmetadata', () => {
        if (audioRef.current) {
          const audioDuration = audioRef.current.duration;
          setDuration(audioDuration);
          setSegments(prev => prev.map(segment => ({
            ...segment,
            endTime: segment.id === '1' ? audioDuration : segment.endTime
          })));
        }
      });
    }
  }, [audioPreview]);
  
  const formatTime = (time: number): string => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    const milliseconds = Math.floor((time % 1) * 1000);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(3, '0')}`;
  };
  
  const handleStartTimeChange = (id: string, value: number) => {
    setSegments(prev => prev.map(segment => {
      if (segment.id === id && value < segment.endTime) {
        return { ...segment, startTime: value };
      }
      return segment;
    }));
    
    if (audioRef.current) {
      audioRef.current.currentTime = value;
    }
  };
  
  const handleEndTimeChange = (id: string, value: number) => {
    setSegments(prev => prev.map(segment => {
      if (segment.id === id && value > segment.startTime) {
        return { ...segment, endTime: value };
      }
      return segment;
    }));
    
    if (audioRef.current) {
      audioRef.current.currentTime = value;
    }
  };
  
  const addSegment = () => {
    const lastSegment = segments[segments.length - 1];
    const newSegment: TrimSegment = {
      id: (segments.length + 1).toString(),
      startTime: lastSegment.endTime,
      endTime: duration,
      name: `Segment ${segments.length + 1}`
    };
    setSegments([...segments, newSegment]);
  };
  
  const removeSegment = (id: string) => {
    if (segments.length > 1) {
      setSegments(prev => prev.filter(segment => segment.id !== id));
      setProcessedSegments(prev => {
        const newMap = new Map(prev);
        newMap.delete(id);
        return newMap;
      });
    }
  };
  
  const processSegment = async (segment: TrimSegment) => {
    if (!file) return;
    
    try {
      const ffmpeg = ffmpegRef.current;
      
      // Write input file to memory
      await ffmpeg.writeFile('input', await fetchFile(file));
      
      // Execute FFmpeg command
      const duration = segment.endTime - segment.startTime;
      await ffmpeg.exec([
        '-i', 'input',
        '-ss', segment.startTime.toString(),
        '-t', duration.toString(),
        '-c:a', 'copy',
        `output_${segment.id}`
      ]);
      
      // Read the output file
      const data = await ffmpeg.readFile(`output_${segment.id}`);
      const blob = new Blob([data], { type: file.type });
      const url = URL.createObjectURL(blob);
      
      return url;
    } catch (error) {
      console.error('Error processing segment:', error);
      throw error;
    }
  };
  
  const processAllSegments = async () => {
    setIsProcessing(true);
    setProgress(0);
    
    try {
      const totalSegments = segments.length;
      const newProcessedSegments = new Map<string, string>();
      
      for (let i = 0; i < segments.length; i++) {
        const segment = segments[i];
        const url = await processSegment(segment);
        if (url) {
          newProcessedSegments.set(segment.id, url);
        }
        setProgress(((i + 1) / totalSegments) * 100);
      }
      
      setProcessedSegments(newProcessedSegments);
    } catch (error) {
      console.error('Error processing segments:', error);
    } finally {
      setIsProcessing(false);
    }
  };
  
  const downloadSegment = (segmentId: string) => {
    const url = processedSegments.get(segmentId);
    if (!url) return;
    
    const segment = segments.find(s => s.id === segmentId);
    if (!segment) return;
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${segment.name}.${file.name.split('.').pop()}`;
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
          <p className="mt-2 text-sm text-gray-500 text-center">
            Duration: {formatTime(duration)}
          </p>
        </div>
        
        <div className="space-y-6">
          {segments.map((segment) => (
            <div key={segment.id} className="space-y-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between">
                <input
                  type="text"
                  value={segment.name}
                  onChange={(e) => {
                    setSegments(prev => prev.map(s => 
                      s.id === segment.id ? { ...s, name: e.target.value } : s
                    ));
                  }}
                  className="text-sm font-medium bg-transparent border-none focus:ring-0 p-0"
                />
                {segments.length > 1 && (
                  <button
                    onClick={() => removeSegment(segment.id)}
                    className="text-red-500 hover:text-red-600 text-sm"
                  >
                    Remove
                  </button>
                )}
              </div>
              
              <div>
                <div className="flex justify-between mb-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Start Time: {formatTime(segment.startTime)}
                  </label>
                  <button
                    onClick={() => audioRef.current && (audioRef.current.currentTime = segment.startTime)}
                    className="text-xs text-indigo-600 hover:text-indigo-500"
                  >
                    <Play className="w-3 h-3" />
                  </button>
                </div>
                <input
                  type="range"
                  min="0"
                  max={duration}
                  step="0.001"
                  value={segment.startTime}
                  onChange={(e) => handleStartTimeChange(segment.id, parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
              
              <div>
                <div className="flex justify-between mb-1">
                  <label className="block text-sm font-medium text-gray-700">
                    End Time: {formatTime(segment.endTime)}
                  </label>
                  <button
                    onClick={() => audioRef.current && (audioRef.current.currentTime = segment.endTime)}
                    className="text-xs text-indigo-600 hover:text-indigo-500"
                  >
                    <Play className="w-3 h-3" />
                  </button>
                </div>
                <input
                  type="range"
                  min="0"
                  max={duration}
                  step="0.001"
                  value={segment.endTime}
                  onChange={(e) => handleEndTimeChange(segment.id, parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
              
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-500">
                  Duration: {formatTime(segment.endTime - segment.startTime)}
                </p>
                {processedSegments.has(segment.id) && (
                  <button
                    onClick={() => downloadSegment(segment.id)}
                    className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Download
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-4 flex justify-between">
          <button
            onClick={addSegment}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Segment
          </button>
          
          <button
            onClick={processAllSegments}
            disabled={isProcessing}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <Scissors className="w-4 h-4 mr-2" />
            {isProcessing ? `Processing (${Math.round(progress)}%)` : 'Process All Segments'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AudioTrim;