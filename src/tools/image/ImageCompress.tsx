import React, { useState } from 'react';
import { Download } from 'lucide-react';

interface ImageCompressProps {
  file: File;
  imagePreview: string | null;
}

const ImageCompress: React.FC<ImageCompressProps> = ({ file, imagePreview }) => {
  const [quality, setQuality] = useState(80);
  const [compressedSize, setCompressedSize] = useState<number | null>(null);
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);

  const handleCompress = () => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;

      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(img, 0, 0);

        canvas.toBlob(
          (blob) => {
            if (!blob) return;
            setCompressedSize(blob.size);
            const newUrl = URL.createObjectURL(blob);
            setCompressedUrl(newUrl);
          },
          'image/jpeg',
          quality / 100
        );
      };
    };
  };

  const handleDownload = () => {
    if (!compressedUrl) return;
    const link = document.createElement('a');
    link.href = compressedUrl;
    link.download = `compressed-${file.name}`;
    link.click();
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
              <div className="p-3 border-t border-gray-200 bg-white">
                <p className="text-sm text-gray-500">
                  Original size: {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>
            </div>
          )}
        </div>

        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Compression Settings</h2>
          <div className="space-y-4">
            <div>
              <label 
                htmlFor="quality"
                className="flex justify-between text-sm font-medium text-gray-700 mb-1"
              >
                <span>Quality</span>
                <span>{quality}%</span>
              </label>
              <input
                type="range"
                id="quality"
                min="1"
                max="100"
                value={quality}
                onChange={(e) => setQuality(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <p className="mt-1 text-xs text-gray-500">
                Lower quality = smaller file size
              </p>
            </div>

            <button
              type="button"
              onClick={handleCompress}
              className="w-full mt-4 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Compress Image
            </button>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Compressed Preview</h2>
        {compressedUrl ? (
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
            <img 
              src={compressedUrl} 
              alt="Compressed" 
              className="max-w-full max-h-[400px] mx-auto object-contain"
            />
            <div className="p-3 border-t border-gray-200 bg-white">
              <p className="text-sm text-gray-500">
                Compressed size: {(compressedSize! / 1024).toFixed(1)} KB
                <br />
                Reduction: {((1 - compressedSize! / file.size) * 100).toFixed(1)}%
              </p>
              <button
                type="button"
                onClick={handleDownload}
                className="mt-3 inline-flex items-center px-3 py-1.5 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <Download className="w-4 h-4 mr-1" />
                Download
              </button>
            </div>
          </div>
        ) : (
          <div className="border border-gray-200 rounded-lg bg-gray-50 flex items-center justify-center h-[400px]">
            <p className="text-gray-400">Compress the image to see preview</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageCompress;
