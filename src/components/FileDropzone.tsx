import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, X } from 'lucide-react';

interface FileDropzoneProps {
  onFilesAccepted: (files: File[]) => void;
  acceptedFileTypes?: string;
  maxFiles?: number;
  maxSize?: number;
  className?: string;
  description?: string;
}

const FileDropzone = ({
  onFilesAccepted,
  acceptedFileTypes = 'image/*',
  maxFiles = 1,
  maxSize = 10485760, // 10MB
  className = '',
  description = 'Drag & drop files here, or click to select files',
}: FileDropzoneProps) => {
  const [files, setFiles] = useState<File[]>([]);
  
  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(acceptedFiles);
    onFilesAccepted(acceptedFiles);
  }, [onFilesAccepted]);
  
  const removeFile = (index: number) => {
    const newFiles = [...files];
    newFiles.splice(index, 1);
    setFiles(newFiles);
    onFilesAccepted(newFiles);
  };
  
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedFileTypes ? { [acceptedFileTypes.split('/')[0]]: [acceptedFileTypes] } : undefined,
    maxFiles,
    maxSize,
  });
  
  return (
    <div className={className}>
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-lg p-8 
          flex flex-col items-center justify-center
          transition-colors duration-200 ease-in-out
          cursor-pointer
          ${isDragActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'}
        `}
      >
        <input {...getInputProps()} />
        <Upload className={`w-12 h-12 ${isDragActive ? 'text-indigo-500' : 'text-gray-400'}`} />
        <p className="mt-2 text-sm font-medium text-gray-700">{description}</p>
        <p className="mt-1 text-xs text-gray-500">
          Max file size: {maxSize / 1048576}MB
          {maxFiles > 1 ? ` • Max files: ${maxFiles}` : ''}
        </p>
      </div>
      
      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((file, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
              <div className="flex items-center">
                <File className="w-5 h-5 text-indigo-500 mr-2" />
                <div>
                  <p className="text-sm font-medium text-gray-700 truncate max-w-xs">{file.name}</p>
                  <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeFile(index)}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileDropzone;