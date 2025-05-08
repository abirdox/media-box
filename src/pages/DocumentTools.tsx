import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FileText, FileType, FileSearch, FilePlus2, FilePlus } from 'lucide-react';
import FileDropzone from '../components/FileDropzone';

// Document Tool Components
import DocumentOCR from '../tools/document/DocumentOCR';
import PDFViewer from '../tools/document/PDFViewer';
import PDFWatermark from '../tools/document/PDFWatermark';
import PDFSplitMerge from '../tools/document/PDFSplitMerge';

const DocumentTools = () => {
  const [searchParams] = useSearchParams();
  const currentTool = searchParams.get('tool') || 'ocr';
  const [files, setFiles] = useState<File[]>([]);
  const [activeFile, setActiveFile] = useState<File | null>(null);
  
  useEffect(() => {
    // Clear file when tool changes
    setFiles([]);
    setActiveFile(null);
  }, [currentTool]);

  const handleNewFile = () => {
    setFiles([]);
    setActiveFile(null);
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
          <p className="text-gray-500">Please upload a document to get started</p>
        </div>
      );
    }
    
    switch (currentTool) {
      case 'ocr':
        return <DocumentOCR file={activeFile} />;
      case 'viewer':
        return <PDFViewer file={activeFile} />;
      case 'watermark':
        return <PDFWatermark file={activeFile} />;
      case 'split':
        return <PDFSplitMerge file={activeFile} />;
      default:
        return <DocumentOCR file={activeFile} />;
    }
  };
  
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Document Tools</h1>
      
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
                currentTool === 'ocr' 
                  ? 'text-indigo-600 border-b-2 border-indigo-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => window.location.href = '/document-tools?tool=ocr'}
            >
              <FileSearch className="w-4 h-4 mr-2" />
              Extract Text (OCR)
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${
                currentTool === 'viewer' 
                  ? 'text-indigo-600 border-b-2 border-indigo-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => window.location.href = '/document-tools?tool=viewer'}
            >
              <FileText className="w-4 h-4 mr-2" />
              PDF Viewer
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${
                currentTool === 'watermark' 
                  ? 'text-indigo-600 border-b-2 border-indigo-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => window.location.href = '/document-tools?tool=watermark'}
            >
              <FileType className="w-4 h-4 mr-2" />
              PDF Watermark
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${
                currentTool === 'split' 
                  ? 'text-indigo-600 border-b-2 border-indigo-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => window.location.href = '/document-tools?tool=split'}
            >
              <FilePlus2 className="w-4 h-4 mr-2" />
              Split/Merge PDF
            </button>
          </div>
        </div>
        
        <div className="p-6">
          {!activeFile ? (
            <FileDropzone 
              onFilesAccepted={handleFilesAccepted} 
              acceptedFileTypes={currentTool === 'ocr' ? 'image/*' : '.pdf'}
              description={`Drag & drop ${currentTool === 'ocr' ? 'an image' : 'a PDF'} here, or click to select`}
            />
          ) : (
            renderTool()
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentTools;