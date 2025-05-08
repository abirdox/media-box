import React, { useState, useEffect, useRef } from 'react';
import { Download } from 'lucide-react';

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

  useEffect(() => {
    const applyLivePreview = () => {
      if (!imagePreview || !canvasRef.current) return;

      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const img = new Image();
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;

        ctx.filter = getCanvasFilter();
        ctx.drawImage(img, 0, 0);

        if (filter === 'negative' || filter === 'blueprint') {
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imageData.data;

          for (let i = 0; i < data.length; i += 4) {
            if (filter === 'negative') {
              data[i] = 255 - data[i];       // Red
              data[i + 1] = 255 - data[i + 1]; // Green
              data[i + 2] = 255 - data[i + 2]; // Blue
            } else if (filter === 'blueprint') {
              const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
              data[i] = 0;
              data[i + 1] = 0;
              data[i + 2] = avg * 1.5;
            }
          }

          ctx.putImageData(imageData, 0, 0);
        }

        setProcessedImage(canvas.toDataURL(file.type || 'image/png'));
      };

      img.src = imagePreview;
    };

    applyLivePreview();
  }, [imagePreview, brightness, contrast, saturation, grayscale, sepia, blur, filter]);

  const getCanvasFilter = () => {
    return [
      `brightness(${brightness}%)`,
      `contrast(${contrast}%)`,
      `saturate(${saturation}%)`,
      `grayscale(${grayscale}%)`,
      `sepia(${sepia}%)`,
      `blur(${blur}px)`
    ].join(' ');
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
                    className={`px-3 py-1 text-sm rounded-md ${filter === f.value
                        ? 'bg-indigo-100 text-indigo-700 border border-indigo-300'
                        : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200'
                      }`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Sliders */}
            {[
              { label: 'Brightness', value: brightness, set: setBrightness, min: 0, max: 200, unit: '%' },
              { label: 'Contrast', value: contrast, set: setContrast, min: 0, max: 200, unit: '%' },
              { label: 'Saturation', value: saturation, set: setSaturation, min: 0, max: 200, unit: '%' },
              { label: 'Grayscale', value: grayscale, set: setGrayscale, min: 0, max: 100, unit: '%' },
              { label: 'Sepia', value: sepia, set: setSepia, min: 0, max: 100, unit: '%' },
              { label: 'Blur', value: blur, set: setBlur, min: 0, max: 10, unit: 'px' }
            ].map(({ label, value, set, min, max, unit }) => (
              <div key={label}>
                <label className="flex justify-between items-center text-sm font-medium text-gray-700 mb-1">
                  <span>{label}</span>
                  <div className="flex items-center space-x-1">
                    <input
                      type="number"
                      min={min}
                      max={max}
                      value={value}
                      onChange={(e) => set(Math.min(max, Math.max(min, parseInt(e.target.value) || 0)))}
                      className="w-16 border rounded px-1 text-right text-sm"
                    />
                    <span>{unit}</span>
                  </div>
                </label>
                <input
                  type="range"
                  min={min}
                  max={max}
                  value={value}
                  onChange={(e) => set(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            ))}

          </div>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Live Preview</h2>
        <div className="border border-gray-200 rounded-lg bg-gray-50 p-4">
          <canvas
            ref={canvasRef}
            className="max-w-full max-h-[400px] mx-auto object-contain"
          />
          {processedImage && (
            <div className="mt-4">
              <p className="text-sm text-gray-500">
                {filter !== 'none'
                  ? `Applied filter: ${filter.charAt(0).toUpperCase() + filter.slice(1)}`
                  : 'Custom filter applied'}
              </p>
              <button
                type="button"
                onClick={downloadImage}
                className="mt-3 inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <Download className="w-4 h-4 mr-1" />
                Download
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageFilters;
