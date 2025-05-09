import React, { useState, useEffect, useRef } from 'react';
import { Scissors, Play, Download, Plus } from 'lucide-react';
import { apiUrl } from '../../config';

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
  const [isProcessingAll, setIsProcessingAll] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [processedSegments, setProcessedSegments] = useState<Map<string, string>>(new Map());
  const [segmentStatus, setSegmentStatus] = useState<Map<string, 'idle' | 'processing' | 'done'>>(new Map());
  const audioRef = useRef<HTMLAudioElement>(null);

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
    setSegments(prev => prev.map(segment =>
      segment.id === id && value < segment.endTime ? { ...segment, startTime: value } : segment
    ));
    if (audioRef.current) audioRef.current.currentTime = value;
  };

  const handleEndTimeChange = (id: string, value: number) => {
    setSegments(prev => prev.map(segment =>
      segment.id === id && value > segment.startTime ? { ...segment, endTime: value } : segment
    ));
    if (audioRef.current) audioRef.current.currentTime = value;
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
      setSegmentStatus(prev => {
        const newMap = new Map(prev);
        newMap.delete(id);
        return newMap;
      });
    }
  };

  const processSegment = async (segment: TrimSegment) => {
    if (!file) return null;

    setSegmentStatus(prev => new Map(prev).set(segment.id, 'processing'));

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('startTime', segment.startTime.toString());
      formData.append('endTime', segment.endTime.toString());

      const response = await fetch(`${apiUrl}/media/trim-audio`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        setProcessedSegments(prev => new Map(prev).set(segment.id, audioUrl));
        setSegmentStatus(prev => new Map(prev).set(segment.id, 'done'));
        return audioUrl;
      } else {
        throw new Error('Failed to process segment');
      }
    } catch (error) {
      console.error('Error processing segment:', error);
      setSegmentStatus(prev => new Map(prev).set(segment.id, 'idle'));
      return null;
    }
  };

  const processAllSegments = async () => {
    setIsProcessingAll(true);
    setProgress(0);

    const total = segments.length;
    for (let i = 0; i < total; i++) {
      const seg = segments[i];
      if (!processedSegments.has(seg.id)) {
        await processSegment(seg);
      }
      setProgress(Math.round(((i + 1) / total) * 100));
    }

    setIsProcessingAll(false);
  };

  const downloadSegment = (segmentId: string) => {
    const url = processedSegments.get(segmentId);
    if (!url) return;

    const segment = segments.find(s => s.id === segmentId);
    if (!segment) return;

    const link = document.createElement('a');
    link.href = url;
    link.download = `${segment.name}.mp3`; // You can change the extension to match the audio format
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
          {segments.map((segment) => {
            const status = segmentStatus.get(segment.id) || 'idle';
            return (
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

                {/* Start Time */}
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
                    disabled={status === 'done'} // Disable slider if processed
                    className={`w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer ${status === 'done' ? 'opacity-50 cursor-not-allowed' : ''}`}
                  />
                </div>

                {/* End Time */}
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
                    disabled={status === 'done'} // Disable slider if processed
                    className={`w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer ${status === 'done' ? 'opacity-50 cursor-not-allowed' : ''}`}
                  />
                </div>

                {/* Audio Preview */}
                {status === 'done' && processedSegments.has(segment.id) && (
                  <div className="mt-2">
                    <audio
                      controls
                      src={processedSegments.get(segment.id)}
                      className="w-full"
                    />
                  </div>
                )}

                {/* Process Button */}
                <div className="flex justify-between items-center">
                  <p className="text-sm text-gray-500">
                    Duration: {formatTime(segment.endTime - segment.startTime)}
                  </p>
                  {status === 'idle' && (
                    <button
                      onClick={() => processSegment(segment)}
                      className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                    >
                      <Scissors className="w-4 h-4 mr-1" />
                      Process
                    </button>
                  )}
                  {status === 'processing' && (
                    <button
                      disabled
                      className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md text-white bg-gray-600"
                    >
                      Processing...
                    </button>
                  )}
                  {status === 'done' && (
                    <button
                      onClick={() => downloadSegment(segment.id)}
                      className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Download
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Add Segment Button */}
          <div className="flex justify-center mt-4">
            <button
              onClick={addSegment}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-indigo-600 hover:text-indigo-800"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Segment
            </button>
          </div>
        </div>

        {/* Process All Button */}
        <div className="mt-4 text-center">
          <button
            onClick={processAllSegments}
            disabled={isProcessingAll}
            className="inline-flex items-center px-6 py-2 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            {isProcessingAll ? `Processing All (${progress}%)` : 'Process All'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AudioTrim;
