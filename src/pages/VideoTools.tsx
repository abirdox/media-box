import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Scissors, Image, Type, Clock, Play, FilePlus, Activity } from 'lucide-react';
import FileDropzone from '../components/FileDropzone';

// Video Tool Components
import VideoTrim from '../tools/video/VideoTrim';
import VideoExtract from '../tools/video/VideoExtract';
import VideoOverlay from '../tools/video/VideoOverlay';
import VideoSpeed from '../tools/video/VideoSpeed';
import VideoPlayer from '../tools/video/VideoPlayer';
import VideoToAudio from '../tools/video/VideoToAudio';

const VideoTools = () => {
  const [searchParams] = useSearchParams();
  const currentTool = searchParams.get('tool') || 'trim';
  const [files, setFiles] = useState<File[]>([]);
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  
  useEffect(() => {
    // Clear file and preview when tool changes
    setFiles([]);
    setActiveFile(null);
    setVideoPreview(null);
  }, [currentTool]);
  
  useEffect(() => {
    // Create preview URL for the active file
    if (activeFile && activeFile.type.startsWith('video/')) {
      const url = URL.createObjectURL(activeFile);
      setVideoPreview(url);
    } else {
      setVideoPreview(null);
    }
    
    // Cleanup preview URL when component unmounts
    return () => {
      if (videoPreview) {
        URL.revokeObjectURL(videoPreview);
      }
    };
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
    setVideoPreview(null);
  };
  
  const renderTool = () => {
    if (!activeFile) {
      return (
        <div className="text-center p-8">
          <p className="text-gray-500">Please upload a video to get started</p>
        </div>
      );
    }
    
    switch (currentTool) {
      case 'trim':
        return <VideoTrim file={activeFile} videoPreview={videoPreview} />;
      case 'extract':
        return <VideoExtract file={activeFile} videoPreview={videoPreview} />;
      case 'overlay':
        return <VideoOverlay file={activeFile} videoPreview={videoPreview} />;
      case 'speed':
        return <VideoSpeed file={activeFile} videoPreview={videoPreview} />;
      case 'audio':
        return <VideoToAudio file={activeFile} videoPreview={videoPreview} />;
      case 'player':
        return <VideoPlayer file={activeFile} videoPreview={videoPreview} />;
      default:
        return <VideoTrim file={activeFile} videoPreview={videoPreview} />;
    }
  };
  
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Video Tools</h1>
      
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
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${
                currentTool === 'trim' 
                  ? 'text-indigo-600 border-b-2 border-indigo-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => window.location.href = '/video-tools?tool=trim'}
            >
              <Scissors className="w-4 h-4 mr-2" />
              Trim Video
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${
                currentTool === 'extract' 
                  ? 'text-indigo-600 border-b-2 border-indigo-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => window.location.href = '/video-tools?tool=extract'}
            >
              <Image className="w-4 h-4 mr-2" />
              Extract Frames
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${
                currentTool === 'overlay' 
                  ? 'text-indigo-600 border-b-2 border-indigo-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => window.location.href = '/video-tools?tool=overlay'}
            >
              <Type className="w-4 h-4 mr-2" />
              Add Overlays
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${
                currentTool === 'speed' 
                  ? 'text-indigo-600 border-b-2 border-indigo-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => window.location.href = '/video-tools?tool=speed'}
            >
              <Clock className="w-4 h-4 mr-2" />
              Change Speed
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${
                currentTool === 'audio' 
                  ? 'text-indigo-600 border-b-2 border-indigo-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => window.location.href = '/video-tools?tool=audio'}
            >
              <Activity className="w-4 h-4 mr-2" />
              To Audio
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${
                currentTool === 'player' 
                  ? 'text-indigo-600 border-b-2 border-indigo-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => window.location.href = '/video-tools?tool=player'}
            >
              <Play className="w-4 h-4 mr-2" />
              Video Player
            </button>
          </div>
        </div>
        
        <div className="p-6">
          {!activeFile ? (
            <FileDropzone 
              onFilesAccepted={handleFilesAccepted} 
              acceptedFileTypes="video/*"
              description="Drag & drop a video here, or click to select"
            />
          ) : (
            renderTool()
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoTools;