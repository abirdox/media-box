import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Crop, FileType, Compass as Compress, Paintbrush, Type, FilePlus, Move } from 'lucide-react';
import FileDropzone from '../components/FileDropzone';

// Image Tool Components
import ImageResize from '../tools/image/ImageResize';
import ImageConvert from '../tools/image/ImageConvert';
import ImageCompress from '../tools/image/ImageCompress';
import ImageFilters from '../tools/image/ImageFilters';
import ImageWatermark from '../tools/image/ImageWatermark';
import ImageCrop from '../tools/image/ImageCrop';

const ImageTools = () => {
  const [searchParams] = useSearchParams();
  const currentTool = searchParams.get('tool') || 'resize';
  const [files, setFiles] = useState<File[]>([]);
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    // Clear file and preview when tool changes
    setFiles([]);
    setActiveFile(null);
    setImagePreview(null);
  }, [currentTool]);

  useEffect(() => {
    // Create preview URL for the active file
    if (activeFile && activeFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(activeFile);
    } else {
      setImagePreview(null);
    }

    // Cleanup preview URL when component unmounts
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [activeFile]);

  const handleNewFile = () => {
    setFiles([]);
    setActiveFile(null);
    setImagePreview(null);
  };

  const handleFilesAccepted = (acceptedFiles: File[]) => {
    setFiles(acceptedFiles);
    if (acceptedFiles.length > 0) {
      setActiveFile(acceptedFiles[0]);
    }
  };

  const renderTool = () => {
    if (!activeFile) {
      return (
        <div className="text-center p-8">
          <p className="text-gray-500">Please upload an image to get started</p>
        </div>
      );
    }

    switch (currentTool) {
      case 'resize':
        return <ImageResize file={activeFile} imagePreview={imagePreview} />;
      case 'crop':
        return <ImageCrop file={activeFile} imagePreview={imagePreview} />;
      case 'convert':
        return <ImageConvert file={activeFile} imagePreview={imagePreview} />;
      case 'compress':
        return <ImageCompress file={activeFile} imagePreview={imagePreview} />;
      case 'filters':
        return <ImageFilters file={activeFile} imagePreview={imagePreview} />;
      case 'watermark':
        return <ImageWatermark file={activeFile} imagePreview={imagePreview} />;
      default:
        return <ImageResize file={activeFile} imagePreview={imagePreview} />;
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Image Tools</h1>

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
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${currentTool === 'resize'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => window.location.href = '/image-tools?tool=resize'}
            >
              <Move className="w-4 h-4 mr-2" />
              Resize
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${currentTool === 'crop'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => window.location.href = '/image-tools?tool=crop'}
            >
              <Crop className="w-4 h-4 mr-2" />
              Crop
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${currentTool === 'convert'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => window.location.href = '/image-tools?tool=convert'}
            >
              <FileType className="w-4 h-4 mr-2" />
              Format Conversion
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${currentTool === 'compress'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => window.location.href = '/image-tools?tool=compress'}
            >
              <Compress className="w-4 h-4 mr-2" />
              Compression
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${currentTool === 'filters'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => window.location.href = '/image-tools?tool=filters'}
            >
              <Paintbrush className="w-4 h-4 mr-2" />
              Filters & Effects
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${currentTool === 'watermark'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => window.location.href = '/image-tools?tool=watermark'}
            >
              <Type className="w-4 h-4 mr-2" />
              Watermark
            </button>
          </div>
        </div>

        <div className="p-6">
          {!activeFile ? (
            <FileDropzone
              onFilesAccepted={handleFilesAccepted}
              acceptedFileTypes="image/*"
              description="Drag & drop an image here, or click to select"
            />
          ) : (
            renderTool()
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageTools;