import React, { useState, useRef } from 'react';
import { Download, FileType } from 'lucide-react';

interface ImageConvertProps {
  file: File;
  imagePreview: string | null;
}

const ImageConvert: React.FC<ImageConvertProps> = ({ file, imagePreview }) => {
  const [selectedFormat, setSelectedFormat] = useState<string>('');
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const formats = [
    { id: 'png', label: 'PNG', mimeType: 'image/png' },
    { id: 'jpeg', label: 'JPEG', mimeType: 'image/jpeg' },
    { id: 'webp', label: 'WebP', mimeType: 'image/webp' }
  ];
  
  const currentFormat = file.type.split('/')[1].toUpperCase();
  
  const convertImage = async () => {
    if (!imagePreview || !selectedFormat || !canvasRef.current) return;
    
    setIsProcessing(true);
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      setIsProcessing(false);
      return;
    }
    
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Draw image on canvas
      ctx.drawImage(img, 0, 0);
      
      // Convert to new format
      const format = formats.find(f => f.id === selectedFormat);
      if (format) {
        const convertedImageUrl = canvas.toDataURL(format.mimeType);
        setProcessedImage(convertedImageUrl);
      }
      
      setIsProcessing(false);
    };
    img.src = imagePreview;
  };
  
  const downloadImage = () => {
    if (!processedImage || !selectedFormat) return;
    
    const format = formats.find(f => f.id === selectedFormat);
    if (!format) return;
    
    const link = document.createElement('a');
    link.href = processedImage;
    link.download = `converted-${file.name.split('.')[0]}.${format.id}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Original Image</h2>
          {imagePreview && (
            <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
              <img 
                src={imagePreview} 
                alt="Original" 
                className="max-w-full max-h-[400px] mx-auto object-contain"
              />
              <div className="p-3 border-t border-gray-200 bg-white">
                <p className="text-sm text-gray-500">
                  Current format: {currentFormat}
                </p>
              </div>
            </div>
          )}
        </div>
        
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Convert Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Output Format
              </label>
              <div className="grid grid-cols-3 gap-2">
                {formats.map((format) => (
                  <button
                    key={format.id}
                    onClick={() => setSelectedFormat(format.id)}
                    disabled={format.label === currentFormat}
                    className={`
                      px-4 py-2 text-sm font-medium rounded-md flex items-center justify-center
                      ${format.label === currentFormat 
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                        : selectedFormat === format.id
                          ? 'bg-indigo-100 text-indigo-700 border border-indigo-300'
                          : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200'
                      }
                    `}
                  >
                    <FileType className="w-4 h-4 mr-2" />
                    {format.label}
                  </button>
                ))}
              </div>
            </div>
            
            <button
              type="button"
              onClick={convertImage}
              disabled={!selectedFormat || isProcessing}
              className="w-full mt-4 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Converting...' : 'Convert Image'}
            </button>
          </div>
        </div>
      </div>
      
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Converted Image Preview</h2>
        {processedImage ? (
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
            <img 
              src={processedImage} 
              alt="Converted" 
              className="max-w-full max-h-[400px] mx-auto object-contain"
            />
            <div className="p-3 border-t border-gray-200 bg-white">
              <p className="text-sm text-gray-500">
                New format: {selectedFormat.toUpperCase()}
              </p>
              <button
                type="button"
                onClick={downloadImage}
                className="mt-3 inline-flex items-center px-3 py-1.5 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <Download className="w-4 h-4 mr-1" />
                Download
              </button>
            </div>
          </div>
        ) : (
          <div className="border border-gray-200 rounded-lg bg-gray-50 flex items-center justify-center h-[400px]">
            <p className="text-gray-400">Convert the image to see preview</p>
          </div>
        )}
        
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>
  );
};

export default ImageConvert;