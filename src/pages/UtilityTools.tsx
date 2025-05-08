import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FileText, Lock, Binary, FilePlus } from 'lucide-react';
import FileDropzone from '../components/FileDropzone';

const UtilityTools = () => {
  const [searchParams] = useSearchParams();
  const currentTool = searchParams.get('tool') || 'metadata';
  const [file, setFile] = useState<File | null>(null);
  const [metadata, setMetadata] = useState<Record<string, any> | null>(null);
  const [base64Output, setBase64Output] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const handleFileAccepted = (files: File[]) => {
    if (files.length > 0) {
      setFile(files[0]);
      if (currentTool === 'metadata') {
        extractMetadata(files[0]);
      } else if (currentTool === 'base64') {
        convertToBase64(files[0]);
      }
    }
  };

  const handleNewFile = () => {
    setFile(null);
    window.location.reload();
  };
  
  const extractMetadata = async (file: File) => {
    const metadata: Record<string, any> = {
      name: file.name,
      size: formatFileSize(file.size),
      type: file.type || 'Unknown',
      lastModified: new Date(file.lastModified).toLocaleString(),
    };
    
    setMetadata(metadata);
  };
  
  const convertToBase64 = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      setBase64Output(base64String.split(',')[1]);
    
    };
    reader.readAsDataURL(file);
  };
  
  const encryptFile = async () => {
    if (!file || !password) return;
    
    setIsProcessing(true);
    
    try {
      const arrayBuffer = await file.arrayBuffer();
      const encoder = new TextEncoder();
      const passwordBuffer = encoder.encode(password);
      
      const key = await crypto.subtle.importKey(
        'raw',
        passwordBuffer,
        { name: 'PBKDF2' },
        false,
        ['deriveBits', 'deriveKey']
      );
      
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      
      const derivedKey = await crypto.subtle.deriveKey(
        {
          name: 'PBKDF2',
          salt: salt,
          iterations: 100000,
          hash: 'SHA-256'
        },
        key,
        { name: 'AES-GCM', length: 256 },
        true,
        ['encrypt']
      );
      
      const encryptedContent = await crypto.subtle.encrypt(
        {
          name: 'AES-GCM',
          iv: iv
        },
        derivedKey,
        arrayBuffer
      );
      
      // Combine salt + iv + encrypted content
      const combinedArray = new Uint8Array(salt.length + iv.length + encryptedContent.byteLength);
      combinedArray.set(salt, 0);
      combinedArray.set(iv, salt.length);
      combinedArray.set(new Uint8Array(encryptedContent), salt.length + iv.length);
      
      // Create and download encrypted file
      const blob = new Blob([combinedArray], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${file.name}.encrypted`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error encrypting file:', error);
    } finally {
      setIsProcessing(false);
    }
  };
  
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };
  
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Utility Tools</h1>
      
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
                currentTool === 'metadata' 
                  ? 'text-indigo-600 border-b-2 border-indigo-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => window.location.href = '/utilities?tool=metadata'}
            >
              <FileText className="w-4 h-4 mr-2" />
              File Metadata
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${
                currentTool === 'base64' 
                  ? 'text-indigo-600 border-b-2 border-indigo-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => window.location.href = '/utilities?tool=base64'}
            >
              <Binary className="w-4 h-4 mr-2" />
              Base64 Converter
            </button>
            <button
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap flex items-center ${
                currentTool === 'encrypt' 
                  ? 'text-indigo-600 border-b-2 border-indigo-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => window.location.href = '/utilities?tool=encrypt'}
            >
              <Lock className="w-4 h-4 mr-2" />
              File Encryption
            </button>
          </div>
        </div>
        
        <div className="p-6">
          <FileDropzone 
            onFilesAccepted={handleFileAccepted} 
            acceptedFileTypes="*/*"
            description="Drag & drop a file here, or click to select"
          />
          
          {file && (
            <div className="mt-6">
              {currentTool === 'metadata' && metadata && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900">File Metadata</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    {Object.entries(metadata).map(([key, value]) => (
                      <div key={key} className="flex justify-between py-2">
                        <span className="text-sm font-medium text-gray-500">{key}</span>
                        <span className="text-sm text-gray-900">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {currentTool === 'base64' && base64Output && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900">Base64 Output</h3>
                  <div className="relative">
                    <textarea
                      value={base64Output}
                      readOnly
                      className="w-full h-32 p-3 border border-gray-300 rounded-md font-mono text-sm"
                    />
                    <button
                      onClick={() => copyToClipboard(base64Output)}
                      className="absolute top-2 right-2 px-3 py-1 text-xs font-medium text-white bg-indigo-600 rounded hover:bg-indigo-700"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              )}
              
              {currentTool === 'encrypt' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900">File Encryption</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Password
                      </label>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        placeholder="Enter encryption password"
                      />
                    </div>
                    <button
                      onClick={encryptFile}
                      disabled={!password || isProcessing}
                      className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {isProcessing ? 'Encrypting...' : 'Encrypt & Download'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UtilityTools;