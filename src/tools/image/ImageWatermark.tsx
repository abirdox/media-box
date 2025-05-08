import React, { useState, useRef, useEffect } from 'react';
import { Download, Type, Image as ImageIcon } from 'lucide-react';

interface ImageWatermarkProps {
  file: File;
  imagePreview: string | null;
}

const ImageWatermark: React.FC<ImageWatermarkProps> = ({ file, imagePreview }) => {
  const [watermarkType, setWatermarkType] = useState<'text' | 'image'>('text');
  const [watermarkText, setWatermarkText] = useState('');
  const [watermarkImage, setWatermarkImage] = useState<File | null>(null);
  const [position, setPosition] = useState('center');
  const [opacity, setOpacity] = useState(50);
  const [watermarkSize, setWatermarkSize] = useState(100); // Size of watermark (100% by default)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Function to draw watermark on the canvas
  const drawWatermark = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
    const img = new Image();
    img.src = imagePreview || '';

    img.onload = () => {
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const x = getXPosition(canvasWidth);
      const y = getYPosition(canvasHeight);

      // Clear previous drawings
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw the original image (without opacity)
      ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);

      // Apply watermark with size and opacity
      if (watermarkType === 'text' && watermarkText) {
        ctx.font = `${watermarkSize}px Arial`; // Use dynamic size
        ctx.fillStyle = `rgba(255, 255, 255, ${opacity / 100})`; // Apply opacity only to the watermark text
        ctx.textAlign = 'center';
        ctx.fillText(watermarkText, x, y);
      } else if (watermarkType === 'image' && watermarkImage) {
        const watermarkImg = new Image();
        watermarkImg.src = URL.createObjectURL(watermarkImage);

        watermarkImg.onload = () => {
          // Apply opacity only to the watermark image
          ctx.globalAlpha = opacity / 100; 
          const imageWidth = (watermarkSize / 100) * 100; // Customize the watermark size
          const imageHeight = (watermarkSize / 100) * 100;
          ctx.drawImage(watermarkImg, x - imageWidth / 2, y - imageHeight / 2, imageWidth, imageHeight);

          // Reset the globalAlpha after drawing the watermark image
          ctx.globalAlpha = 1;
        };
      }
    };
  };

  const getXPosition = (canvasWidth: number) => {
    switch (position) {
      case 'top-left':
      case 'center-left':
      case 'bottom-left':
        return 50;
      case 'top-center':
      case 'center':
      case 'bottom-center':
        return canvasWidth / 2;
      case 'top-right':
      case 'center-right':
      case 'bottom-right':
        return canvasWidth - 50;
      default:
        return canvasWidth / 2;
    }
  };

  const getYPosition = (canvasHeight: number) => {
    switch (position) {
      case 'top-left':
      case 'top-center':
      case 'top-right':
        return 50;
      case 'center-left':
      case 'center':
      case 'center-right':
        return canvasHeight / 2;
      case 'bottom-left':
      case 'bottom-center':
      case 'bottom-right':
        return canvasHeight - 50;
      default:
        return canvasHeight / 2;
    }
  };

  // Automatically update canvas when any setting changes
  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx && imagePreview) {
        drawWatermark(canvas, ctx);
      }
    }
  }, [watermarkText, watermarkImage, position, opacity, watermarkSize, watermarkType, imagePreview]);

  const handleDownload = () => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const dataURL = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataURL;
      link.download = 'watermarked-image.png';
      link.click();
    }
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
                className="max-w-full max-h-[300px] mx-auto object-contain"
              />
            </div>
          )}
        </div>

        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Watermark Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Watermark Type</label>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setWatermarkType('text')}
                  className={`flex items-center px-4 py-2 rounded-md ${
                    watermarkType === 'text'
                      ? 'bg-indigo-100 text-indigo-700 border border-indigo-300'
                      : 'bg-gray-100 text-gray-700 border border-gray-200'
                  }`}
                >
                  <Type className="w-4 h-4 mr-2" />
                  Text
                </button>
                <button
                  type="button"
                  onClick={() => setWatermarkType('image')}
                  className={`flex items-center px-4 py-2 rounded-md ${
                    watermarkType === 'image'
                      ? 'bg-indigo-100 text-indigo-700 border border-indigo-300'
                      : 'bg-gray-100 text-gray-700 border border-gray-200'
                  }`}
                >
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Image
                </button>
              </div>
            </div>

            {watermarkType === 'text' ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Watermark Text</label>
                <input
                  type="text"
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  placeholder="Enter watermark text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Watermark Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setWatermarkImage(e.target.files?.[0] || null)}
                  className="w-full"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Position</label>
              <select
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="top-left">Top Left</option>
                <option value="top-center">Top Center</option>
                <option value="top-right">Top Right</option>
                <option value="center-left">Center Left</option>
                <option value="center">Center</option>
                <option value="center-right">Center Right</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="bottom-center">Bottom Center</option>
                <option value="bottom-right">Bottom Right</option>
              </select>
            </div>

            <div>
              <label htmlFor="opacity" className="flex justify-between text-sm font-medium text-gray-700 mb-1">
                <span>Opacity</span>
                <span>{opacity}%</span>
              </label>
              <input
                type="range"
                id="opacity"
                min="0"
                max="100"
                value={opacity}
                onChange={(e) => setOpacity(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <label htmlFor="size" className="flex justify-between text-sm font-medium text-gray-700 mb-1">
                <span>Watermark Size</span>
                <span>{watermarkSize}%</span>
              </label>
              <input
                type="range"
                id="size"
                min="10"
                max="200"
                value={watermarkSize}
                onChange={(e) => setWatermarkSize(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <button
              type="button"
              className="w-full mt-4 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Add Watermark
            </button>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Preview</h2>
        {imagePreview ? (
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
            <canvas
              ref={canvasRef}
              width={600} // Set canvas width according to image size
              height={400} // Set canvas height according to image size
              className="max-w-full max-h-[400px] mx-auto"
            />
            <div className="p-3 border-t border-gray-200 bg-white">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <Download className="w-4 h-4 mr-1" />
                Download
              </button>
            </div>
          </div>
        ) : (
          <div className="border border-gray-200 rounded-lg bg-gray-50 flex items-center justify-center h-[400px]">
            <p className="text-gray-400">Add a watermark to see preview</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageWatermark;
