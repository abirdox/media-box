import React, { useState, useEffect, useRef } from 'react';
import { Download, RefreshCw, Lock, Unlock } from 'lucide-react';

interface ImageResizeProps {
  file: File;
  imagePreview: string | null;
}

const ImageResize = ({ file, imagePreview }: ImageResizeProps) => {
  const [width, setWidth] = useState<number>(0);
  const [height, setHeight] = useState<number>(0);
  const [originalWidth, setOriginalWidth] = useState<number>(0);
  const [originalHeight, setOriginalHeight] = useState<number>(0);
  const [maintainAspectRatio, setMaintainAspectRatio] = useState<boolean>(true);
  const [originalAspectRatio, setOriginalAspectRatio] = useState<number>(1);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [processing, setProcessing] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    if (imagePreview) {
      const img = new Image();
      img.onload = () => {
        setOriginalWidth(img.width);
        setOriginalHeight(img.height);
        setWidth(img.width);
        setHeight(img.height);
        setOriginalAspectRatio(img.width / img.height);
      };
      img.src = imagePreview;
    }
  }, [imagePreview]);
  
  const handleWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newWidth = parseInt(e.target.value, 10);
    setWidth(newWidth);
    
    if (maintainAspectRatio && originalAspectRatio) {
      setHeight(Math.round(newWidth / originalAspectRatio));
    }
  };
  
  const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newHeight = parseInt(e.target.value, 10);
    setHeight(newHeight);
    
    if (maintainAspectRatio && originalAspectRatio) {
      setWidth(Math.round(newHeight * originalAspectRatio));
    }
  };
  
  const toggleAspectRatio = () => {
    setMaintainAspectRatio(!maintainAspectRatio);
  };
  
  const resetDimensions = () => {
    setWidth(originalWidth);
    setHeight(originalHeight);
  };
  
  const processImage = () => {
    if (!imagePreview || !canvasRef.current) return;
    
    setProcessing(true);
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      setProcessing(false);
      return;
    }
    
    const img = new Image();
    img.onload = () => {
      canvas.width = width;
      canvas.height = height;
      
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw resized image
      ctx.drawImage(img, 0, 0, width, height);
      
      // Get data URL
      const resizedImageUrl = canvas.toDataURL(file.type || 'image/png');
      setProcessedImage(resizedImageUrl);
      setProcessing(false);
    };
    img.src = imagePreview;
  };
  
  const downloadImage = () => {
    if (!processedImage) return;
    
    const link = document.createElement('a');
    link.href = processedImage;
    link.download = `resized-${file.name}`;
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
                  Original size: {originalWidth} × {originalHeight} pixels
                </p>
              </div>
            </div>
          )}
        </div>
        
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Resize Settings</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label 
                  htmlFor="width" 
                  className="block text-sm font-medium text-gray-700"
                >
                  Width (px)
                </label>
                <input
                  type="number"
                  id="width"
                  value={width}
                  onChange={handleWidthChange}
                  min="1"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label 
                  htmlFor="height" 
                  className="block text-sm font-medium text-gray-700"
                >
                  Height (px)
                </label>
                <input
                  type="number"
                  id="height"
                  value={height}
                  onChange={handleHeightChange}
                  min="1"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={toggleAspectRatio}
                className="inline-flex items-center text-sm text-gray-600 hover:text-indigo-600"
              >
                {maintainAspectRatio ? (
                  <>
                    <Lock className="w-4 h-4 mr-1" />
                    Aspect ratio locked
                  </>
                ) : (
                  <>
                    <Unlock className="w-4 h-4 mr-1" />
                    Aspect ratio unlocked
                  </>
                )}
              </button>
              
              <button
                type="button"
                onClick={resetDimensions}
                className="inline-flex items-center text-sm text-gray-600 hover:text-indigo-600"
              >
                <RefreshCw className="w-4 h-4 mr-1" />
                Reset to original
              </button>
            </div>
            
            <button
              type="button"
              onClick={processImage}
              disabled={processing}
              className="w-full mt-4 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {processing ? 'Processing...' : 'Resize Image'}
            </button>
          </div>
        </div>
      </div>
      
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Resized Image Preview</h2>
        {processedImage ? (
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
            <img 
              src={processedImage} 
              alt="Resized" 
              className="max-w-full max-h-[400px] mx-auto object-contain"
            />
            <div className="p-3 border-t border-gray-200 bg-white">
              <p className="text-sm text-gray-500">
                New size: {width} × {height} pixels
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
            <p className="text-gray-400">Resize the image to see preview</p>
          </div>
        )}
        
        {/* Hidden canvas for processing */}
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>
  );
};

export default ImageResize;