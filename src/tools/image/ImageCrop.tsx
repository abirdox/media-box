import React, { useState, useCallback, useEffect } from 'react';
import Cropper from 'react-easy-crop';
import { Download, RefreshCw } from 'lucide-react';
import { getCroppedImg } from '../../utils/cropImage';

interface ImageCropProps {
  file: File;
  imagePreview: string | null;
}

const ImageCrop = ({ file, imagePreview }: ImageCropProps) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [cropSize, setCropSize] = useState({ width: 200, height: 200 });
  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });

  const onCropComplete = useCallback((_: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const showCroppedImage = useCallback(async () => {
    if (!imagePreview || !croppedAreaPixels) return;
    setProcessing(true);
    try {
      const croppedImg = await getCroppedImg(imagePreview, croppedAreaPixels, file.type);
      setCroppedImage(croppedImg);
    } catch (e) {
      console.error(e);
    } finally {
      setProcessing(false);
    }
  }, [croppedAreaPixels, imagePreview, file]);

  const downloadImage = () => {
    if (!croppedImage) return;
    const link = document.createElement('a');
    link.href = croppedImage;
    link.download = `cropped-${file.name}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetCrop = () => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCropSize({ width: 200, height: 200 });
    setCroppedImage(null);
  };

  useEffect(() => {
    if (!imagePreview) return;

    const img = new Image();
    img.src = imagePreview;
    img.onload = () => {
      setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight });

      // Set initial crop size to 50% of the image
      setCropSize({
        width: Math.floor(img.naturalWidth / 2),
        height: Math.floor(img.naturalHeight / 2),
      });
    };
  }, [imagePreview]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Left Panel: Controls and Cropper */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Crop Controls</h2>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">Frame Width (X)</label>
          <input
            type="range"
            min={50}
            max={480}
            step={10}
            value={cropSize.width}
            onChange={(e) => setCropSize({ ...cropSize, width: Number(e.target.value) })}
            className="w-full"
          />
          <div className="text-sm text-gray-500">
            Current: {cropSize.width}px / Max: {imageDimensions.width}px
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">Frame Height (Y)</label>
          <input
            type="range"
            min={50}
            max={400}
            step={10}
            value={cropSize.height}
            onChange={(e) => setCropSize({ ...cropSize, height: Number(e.target.value) })}
            className="w-full"
          />
          <div className="text-sm text-gray-500">
            Current: {cropSize.height}px / Max: {imageDimensions.height}px
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">Zoom</label>
          <input
            type="range"
            min={1}
            max={3}
            step={0.1}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full"
          />
        </div>

        <div className="relative w-full h-[400px] bg-gray-200 rounded-md overflow-hidden">
          {imagePreview && (
            <Cropper
              image={imagePreview}
              crop={crop}
              zoom={zoom}
              cropSize={cropSize}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
              cropShape="rect"
              showGrid={true}
            />
          )}
        </div>

        <div className="mt-4 flex gap-4">
          <button
            type="button"
            onClick={resetCrop}
            className="flex items-center text-sm text-gray-600 hover:text-indigo-600"
          >
            <RefreshCw className="w-4 h-4 mr-1" />
            Reset
          </button>

          <button
            type="button"
            onClick={showCroppedImage}
            disabled={processing}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {processing ? 'Processing...' : 'Crop Image'}
          </button>
        </div>
      </div>

      {/* Right Panel: Cropped Output */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Cropped Image Preview</h2>
        {croppedImage ? (
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
            <img
              src={croppedImage}
              alt="Cropped"
              className="max-w-full max-h-[400px] mx-auto object-contain"
            />
            <div className="p-3 border-t border-gray-200 bg-white text-center">
              <button
                type="button"
                onClick={downloadImage}
                className="inline-flex items-center px-3 py-1.5 text-sm text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
              >
                <Download className="w-4 h-4 mr-1" />
                Download
              </button>
            </div>
          </div>
        ) : (
          <div className="border border-gray-200 rounded-lg bg-gray-50 flex items-center justify-center h-[400px]">
            <p className="text-gray-400">Crop the image to see preview</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageCrop;
