import React, { useState, useEffect, useRef } from 'react';
import { Download, RotateCw } from 'lucide-react';

interface ImageFiltersProps {
  file: File;
  imagePreview: string | null;
}

const ImageFilters = ({ file, imagePreview }: ImageFiltersProps) => {
  const [filter, setFilter] = useState<string>('none');
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [saturation, setSaturation] = useState<number>(100);
  const [grayscale, setGrayscale] = useState<number>(0);
  const [sepia, setSepia] = useState<number>(0);
  const [blur, setBlur] = useState<number>(0);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [processing, setProcessing] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    switch (filter) {
      case 'none':
        setBrightness(100);
        setContrast(100);
        setSaturation(100);
        setGrayscale(0);
        setSepia(0);
        setBlur(0);
        break;
      case 'grayscale':
        setBrightness(100);
        setContrast(110);
        setSaturation(0);
        setGrayscale(100);
        setSepia(0);
        setBlur(0);
        break;
      case 'sepia':
        setBrightness(95);
        setContrast(95);
        setSaturation(50);
        setGrayscale(0);
        setSepia(100);
        setBlur(0);
        break;
      case 'vintage':
        setBrightness(120);
        setContrast(90);
        setSaturation(85);
        setGrayscale(10);
        setSepia(30);
        setBlur(0);
        break;
      case 'polaroid':
        setBrightness(108);
        setContrast(115);
        setSaturation(75);
        setGrayscale(0);
        setSepia(20);
        setBlur(0);
        break;
      case 'blueprint':
        setBrightness(100);
        setContrast(120);
        setSaturation(100);
        setGrayscale(0);
        setSepia(0);
        setBlur(0);
        break;
      case 'negative':
        setBrightness(100);
        setContrast(100);
        setSaturation(100);
        setGrayscale(0);
        setSepia(0);
        setBlur(0);
        break;
    }
  }, [filter]);
  
  const applyFilter = async () => {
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
      canvas.width = img.width;
      canvas.height = img.height;
      
      ctx.filter = getCanvasFilter();
      ctx.drawImage(img, 0, 0);
      
      if (filter === 'negative') {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        for (let i = 0; i < data.length; i += 4) {
          data[i] = 255 - data[i];         // Red
          data[i + 1] = 255 - data[i + 1]; // Green
          data[i + 2] = 255 - data[i + 2]; // Blue
        }
        
        ctx.putImageData(imageData, 0, 0);
      } else if (filter === 'blueprint') {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        for (let i = 0; i < data.length; i += 4) {
          const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
          data[i] = 0;              // Red
          data[i + 1] = 0;          // Green
          data[i + 2] = avg * 1.5;  // Blue
        }
        
        ctx.putImageData(imageData, 0, 0);
      }
      
      const filteredImageUrl = canvas.toDataURL(file.type || 'image/png');
      setProcessedImage(filteredImageUrl);
      setProcessing(false);
    };
    img.src = imagePreview;
  };
  
  const getCanvasFilter = () => {
    const filters = [
      `brightness(${brightness}%)`,
      `contrast(${contrast}%)`,
      `saturate(${saturation}%)`,
      `grayscale(${grayscale}%)`,
      `sepia(${sepia}%)`,
      `blur(${blur}px)`
    ];
    
    return filters.join(' ');
  };
  
  const downloadImage = () => {
    if (!processedImage) return;
    
    const link = document.createElement('a');
    link.href = processedImage;
    link.download = `filtered-${file.name}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const filters = [
    { name: 'None', value: 'none' },
    { name: 'Grayscale', value: 'grayscale' },
    { name: 'Sepia', value: 'sepia' },
    { name: 'Vintage', value: 'vintage' },
    { name: 'Polaroid', value: 'polaroid' },
    { name: 'Blueprint', value: 'blueprint' },
    { name: 'Negative', value: 'negative' },
  ];
  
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
                className="max-w-full max-h-[300px] mx-auto object-contain"
              />
            </div>
          )}
        </div>
        
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Filter Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Preset Filters
              </label>
              <div className="flex flex-wrap gap-2">
                {filters.map(f => (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => setFilter(f.value)}
                    className={`px-3 py-1 text-sm rounded-md ${
                      filter === f.value 
                        ? 'bg-indigo-100 text-indigo-700 border border-indigo-300' 
                        : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200'
                    }`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label 
                htmlFor="brightness"
                className="flex justify-between text-sm font-medium text-gray-700 mb-1"
              >
                <span>Brightness</span>
                <span>{brightness}%</span>
              </label>
              <input
                type="range"
                id="brightness"
                min="0"
                max="200"
                value={brightness}
                onChange={(e) => setBrightness(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            
            <div>
              <label 
                htmlFor="contrast"
                className="flex justify-between text-sm font-medium text-gray-700 mb-1"
              >
                <span>Contrast</span>
                <span>{contrast}%</span>
              </label>
              <input
                type="range"
                id="contrast"
                min="0"
                max="200"
                value={contrast}
                onChange={(e) => setContrast(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            
            <div>
              <label 
                htmlFor="saturation"
                className="flex justify-between text-sm font-medium text-gray-700 mb-1"
              >
                <span>Saturation</span>
                <span>{saturation}%</span>
              </label>
              <input
                type="range"
                id="saturation"
                min="0"
                max="200"
                value={saturation}
                onChange={(e) => setSaturation(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            
            <div>
              <label 
                htmlFor="grayscale"
                className="flex justify-between text-sm font-medium text-gray-700 mb-1"
              >
                <span>Grayscale</span>
                <span>{grayscale}%</span>
              </label>
              <input
                type="range"
                id="grayscale"
                min="0"
                max="100"
                value={grayscale}
                onChange={(e) => setGrayscale(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            
            <div>
              <label 
                htmlFor="sepia"
                className="flex justify-between text-sm font-medium text-gray-700 mb-1"
              >
                <span>Sepia</span>
                <span>{sepia}%</span>
              </label>
              <input
                type="range"
                id="sepia"
                min="0"
                max="100"
                value={sepia}
                onChange={(e) => setSepia(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            
            <div>
              <label 
                htmlFor="blur"
                className="flex justify-between text-sm font-medium text-gray-700 mb-1"
              >
                <span>Blur</span>
                <span>{blur}px</span>
              </label>
              <input
                type="range"
                id="blur"
                min="0"
                max="10"
                value={blur}
                onChange={(e) => setBlur(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            
            <button
              type="button"
              onClick={applyFilter}
              disabled={processing}
              className="w-full mt-4 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              <RotateCw className="w-4 h-4 mr-2" />
              {processing ? 'Processing...' : 'Apply Filter'}
            </button>
          </div>
        </div>
      </div>
      
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Filter Preview</h2>
        {processedImage ? (
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
            <img 
              src={processedImage} 
              alt="Filtered" 
              className="max-w-full max-h-[400px] mx-auto object-contain"
            />
            <div className="p-3 border-t border-gray-200 bg-white">
              <p className="text-sm text-gray-500">
                {filter !== 'none' 
                  ? `Applied filter: ${filter.charAt(0).toUpperCase() + filter.slice(1)}` 
                  : 'Custom filter applied'
                }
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
            <p className="text-gray-400">Apply a filter to see preview</p>
          </div>
        )}
        
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>
  );
};

export default ImageFilters;