import React, { useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';

interface ImageBackgroundRemoverProps {
  file: File;
  imagePreview: string | null;
}

const ImageBackgroundRemover = ({ file, imagePreview }: ImageBackgroundRemoverProps) => {
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [processing, setProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const removeBackground = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('image', file);

      const res = await fetch('/api/remove-background', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error('Failed to process image');

      const data = await res.json();
      setProcessedImage(data.processedImage); // base64 dataURL
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setProcessing(false);
    }
  };

  const downloadImage = () => {
    if (!processedImage) return;

    const link = document.createElement('a');
    link.href = processedImage;
    link.download = `no-bg-${file.name}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetOutput = () => {
    setProcessedImage(null);
    setError(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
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
                File: {file.name}
              </p>
            </div>
          </div>
        )}

        <button
          onClick={removeBackground}
          disabled={processing}
          className="w-full mt-6 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {processing ? 'Processing...' : 'Remove Background'}
        </button>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Processed Image</h2>
        {processedImage ? (
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
            <img
              src={processedImage}
              alt="No Background"
              className="max-w-full max-h-[400px] mx-auto object-contain"
            />
            <div className="p-3 border-t border-gray-200 bg-white flex flex-col gap-3">
              <button
                onClick={downloadImage}
                className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
              >
                <Download className="w-4 h-4 mr-1" />
                Download PNG
              </button>
              <button
                onClick={resetOutput}
                className="inline-flex items-center text-sm text-gray-600 hover:text-indigo-600"
              >
                <RefreshCw className="w-4 h-4 mr-1" />
                Reset
              </button>
            </div>
          </div>
        ) : (
          <div className="border border-gray-200 rounded-lg bg-gray-50 flex items-center justify-center h-[400px]">
            <p className="text-gray-400">
              {processing ? 'Processing...' : 'Click "Remove Background" to see result'}
            </p>
          </div>
        )}

        {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
      </div>
    </div>
  );
};

export default ImageBackgroundRemover;
