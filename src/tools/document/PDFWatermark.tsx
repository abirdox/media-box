import React, { useState, useEffect } from 'react';
import { PDFDocument, rgb, degrees } from 'pdf-lib';
import { Download, Type, Image as ImageIcon } from 'lucide-react';

interface PDFWatermarkProps {
  file: File;
}

const PDFWatermark = ({ file }: PDFWatermarkProps) => {
  const [watermarkType, setWatermarkType] = useState<'text' | 'image'>('text');
  const [watermarkText, setWatermarkText] = useState('');
  const [watermarkImage, setWatermarkImage] = useState<File | null>(null);
  const [opacity, setOpacity] = useState(30);
  const [rotation, setRotation] = useState(45);
  const [fontSize, setFontSize] = useState(40);
  const [positionX, setPositionX] = useState(50); // percentage (0–100)
  const [positionY, setPositionY] = useState(50);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const generateWatermarkedPdf = async () => {
    if (!file) return;

    try {
      const existingPdfBytes = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      const pages = pdfDoc.getPages();

      for (const page of pages) {
        const { width, height } = page.getSize();
        const x = (positionX / 100) * width;
        const y = (positionY / 100) * height;

        if (watermarkType === 'text' && watermarkText) {
          page.drawText(watermarkText, {
            x: x - fontSize * 2,
            y: y,
            size: fontSize,
            opacity: opacity / 100,
            color: rgb(0.5, 0.5, 0.5),
            rotate: degrees(rotation),
          });
        }

        if (watermarkType === 'image' && watermarkImage) {
          const imgBytes = await watermarkImage.arrayBuffer();
          const img = watermarkImage.type.includes('png')
            ? await pdfDoc.embedPng(imgBytes)
            : await pdfDoc.embedJpg(imgBytes);

          const imgDims = img.scale(fontSize / 100); // fontSize acts as percentage scale
          page.drawImage(img, {
            x: x - imgDims.width / 2,
            y: y - imgDims.height / 2,
            width: imgDims.width,
            height: imgDims.height,
            opacity: opacity / 100,
            rotate: degrees(rotation),
          });
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    } catch (error) {
      console.error('Preview error:', error);
    }
  };

  useEffect(() => {
    if (
      !file ||
      (watermarkType === 'text' && !watermarkText) ||
      (watermarkType === 'image' && !watermarkImage)
    ) {
      return;
    }

    const debounceTimeout = setTimeout(() => {
      generateWatermarkedPdf();
    }, 1000); // 1 second debounce

    return () => clearTimeout(debounceTimeout);
  }, [
    file,
    watermarkType,
    watermarkText,
    watermarkImage,
    opacity,
    rotation,
    fontSize,
    positionX,
    positionY,
  ]);

  const handleDownload = async () => {
    if (!previewUrl) return;
    setIsProcessing(true);
    try {
      const res = await fetch(previewUrl);
      const blob = await res.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `watermarked-${file.name}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('Download failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSliderChange = (setter: React.Dispatch<React.SetStateAction<number>>, min: number, max: number) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setter(Math.min(Math.max(Number(e.target.value), min), max));
  };

  const handleInputChange = (setter: React.Dispatch<React.SetStateAction<number>>, min: number, max: number) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = Math.min(Math.max(Number(e.target.value), min), max);
    setter(value);
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-8">
        {/* Left Section for Parameters */}
        <div className="w-1/2 space-y-4">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="space-y-4">
              {/* Type Selector */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Watermark Type
                </label>
                <div className="flex space-x-4">
                  <button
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

              {/* Input Fields */}
              {watermarkType === 'text' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Watermark Text
                  </label>
                  <input
                    type="text"
                    value={watermarkText}
                    onChange={(e) => setWatermarkText(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Watermark Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setWatermarkImage(e.target.files?.[0] || null)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
              )}

              {/* Controls */}
              <div className="grid grid-cols-2 gap-4">
                {/* Opacity Control */}
                <div>
                  <label className="block text-sm mb-1">Opacity</label>
                  <div className="flex items-center">
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={opacity}
                      onChange={handleSliderChange(setOpacity, 10, 100)}
                      className="w-full"
                    />
                    <input
                      type="number"
                      value={opacity}
                      onChange={handleInputChange(setOpacity, 10, 100)}
                      className="w-16 ml-2 border border-gray-300 rounded-md"
                    />
                    <span>%</span>
                  </div>
                </div>
                {/* Rotation Control */}
                <div>
                  <label className="block text-sm mb-1">Rotation</label>
                  <div className="flex items-center">
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={rotation}
                      onChange={handleSliderChange(setRotation, 0, 360)}
                      className="w-full"
                    />
                    <input
                      type="number"
                      value={rotation}
                      onChange={handleInputChange(setRotation, 0, 360)}
                      className="w-16 ml-2 border border-gray-300 rounded-md"
                    />
                    <span>°</span>
                  </div>
                </div>
                {/* Font Size Control */}
                <div>
                  <label className="block text-sm mb-1">Font Size</label>
                  <div className="flex items-center">
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={fontSize}
                      onChange={handleSliderChange(setFontSize, 10, 100)}
                      className="w-full"
                    />
                    <input
                      type="number"
                      value={fontSize}
                      onChange={handleInputChange(setFontSize, 10, 100)}
                      className="w-16 ml-2 border border-gray-300 rounded-md"
                    />
                    <span>px</span>
                  </div>
                </div>
                {/* Position X Control */}
                <div>
                  <label className="block text-sm mb-1">Position X</label>
                  <div className="flex items-center">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={positionX}
                      onChange={handleSliderChange(setPositionX, 0, 100)}
                      className="w-full"
                    />
                    <input
                      type="number"
                      value={positionX}
                      onChange={handleInputChange(setPositionX, 0, 100)}
                      className="w-16 ml-2 border border-gray-300 rounded-md"
                    />
                    <span>%</span>
                  </div>
                </div>
                {/* Position Y Control */}
                <div>
                  <label className="block text-sm mb-1">Position Y</label>
                  <div className="flex items-center">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={positionY}
                      onChange={handleSliderChange(setPositionY, 0, 100)}
                      className="w-full"
                    />
                    <input
                      type="number"
                      value={positionY}
                      onChange={handleInputChange(setPositionY, 0, 100)}
                      className="w-16 ml-2 border border-gray-300 rounded-md"
                    />
                    <span>%</span>
                  </div>
                </div>
              </div>

              {/* Download Button */}
              <button
                onClick={handleDownload}
                disabled={isProcessing || !previewUrl}
                className="w-full mt-4 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4 mr-2" />
                {isProcessing ? 'Processing...' : 'Download Watermarked PDF'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Section for PDF Preview */}
        <div className="w-1/2">
          {previewUrl && (
            <div className="mt-4">
              <iframe
                src={previewUrl}
                className="w-full h-[400px] border"
                title="PDF Preview"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PDFWatermark;
