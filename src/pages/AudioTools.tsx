import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Scissors, Volume2, Clock, Mic, Activity, FilePlus } from 'lucide-react';
import FileDropzone from '../components/FileDropzone';

// Audio Tool Components
import AudioTrim from '../tools/audio/AudioTrim';
import AudioVolume from '../tools/audio/AudioVolume';
import AudioSpeed from '../tools/audio/AudioSpeed';
import AudioRecord from '../tools/audio/AudioRecord';
import AudioVisualizer from '../tools/audio/AudioVisualizer';

const AudioTools = () => {
  const [searchParams] = useSearchParams();
  const currentTool = searchParams.get('tool') || 'trim';
  const [files, setFiles] = useState<File[]>([]);
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [audioPreview, setAudioPreview] = useState<string | null>(null);

  useEffect(() => {
    // Clear file and preview when tool changes
    setFiles([]);
    setActiveFile(null);
    setAudioPreview(null);
  }, [currentTool]);

  useEffect(() => {
    // Create preview URL for the active file
    if (activeFile && activeFile.type.startsWith('audio/')) {
      const url = URL.createObjectURL(activeFile);
      setAudioPreview(url);

      return () => {
        URL.revokeObjectURL(url);
      };
    }
  }, [activeFile]);

  const handleFilesAccepted = (acceptedFiles: File[]) => {
    setFiles(acceptedFiles);
    if (acceptedFiles.length > 0) {
      setActiveFile(acceptedFiles[0]);
    }
  };


  const handleNewFile = () => {
    setFiles([]);
    setActiveFile(null);
    setAudioPreview(null);
  };

  const renderTool = () => {
    if (!activeFile && currentTool !== 'record') {
      return (
        <div className="text-center p-8">
          <p className="text-gray-500">Please upload an audio file to get started</p>
        </div>
      );
    }

    switch (currentTool) {
      case 'trim':
        return <AudioTrim file={activeFile!} audioPreview={audioPreview} />;
      case 'volume':
        return <AudioVolume file={activeFile!} audioPreview={audioPreview} />;
      case 'speed':
        return <AudioSpeed file={activeFile!} audioPreview={audioPreview} />;
      case 'record':
        return <AudioRecord />;
      case 'visualizer':
        return <AudioVisualizer file={activeFile!} audioPreview={audioPreview} />;
      default:
        return <AudioTrim file={activeFile!} audioPreview={audioPreview} />;
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Audio Tools</h1>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-8">
        <div className="border-b border-gray-200">
          <div className="flex overflow-x-auto hide-scrollbar">
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center rounded-md transition-colors duration-200 text-white bg-indigo-600 hover:bg-indigo-500`}
              onClick={() => handleNewFile()}
            >
              <FilePlus className="w-4 h-4 mr-2" />
              NEW
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${currentTool === 'trim'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => window.location.href = '/audio-tools?tool=trim'}
            >
              <Scissors className="w-4 h-4 mr-2" />
              Trim & Split
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${currentTool === 'volume'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => window.location.href = '/audio-tools?tool=volume'}
            >
              <Volume2 className="w-4 h-4 mr-2" />
              Adjust Volume
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${currentTool === 'speed'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => window.location.href = '/audio-tools?tool=speed'}
            >
              <Clock className="w-4 h-4 mr-2" />
              Playback Speed
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${currentTool === 'record'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => window.location.href = '/audio-tools?tool=record'}
            >
              <Mic className="w-4 h-4 mr-2" />
              Record Audio
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${currentTool === 'visualizer'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => window.location.href = '/audio-tools?tool=visualizer'}
            >
              <Activity className="w-4 h-4 mr-2" />
              Audio Visualizer
            </button>
          </div>
        </div>

        <div className="p-6">
          {currentTool !== 'record' && !activeFile ? (
            <FileDropzone
              onFilesAccepted={handleFilesAccepted}
              acceptedFileTypes="audio/*"
              description="Drag & drop an audio file here, or click to select"
            />
          ) : (
            renderTool()
          )}
        </div>
      </div>
    </div>
  );
};

export default AudioTools;