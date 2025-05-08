import React, { useState } from 'react';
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
  const [isProcessing, setIsProcessing] = useState(false);
  
  const addWatermark = async () => {
    if (!file) return;
    
    setIsProcessing(true);
    
    try {
      const existingPdfBytes = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      const pages = pdfDoc.getPages();
      
      for (const page of pages) {
        const { width, height } = page.getSize();
        
        if (watermarkType === 'text' && watermarkText) {
          page.drawText(watermarkText, {
            x: width / 2,
            y: height / 2,
            size: 50,
            opacity: opacity / 100,
            color: rgb(0.5, 0.5, 0.5),
            rotate: degrees(rotation),
          });
        }
        // Image watermark would be implemented here
      }
      
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `watermarked-${file.name}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error adding watermark:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="space-y-4">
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
          
          {watermarkType === 'text' ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Watermark Text
              </label>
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
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Watermark Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setWatermarkImage(e.target.files?.[0] || null)}
                className="w-full"
              />
            </div>
          )}
          
          <div>
            <label 
              htmlFor="opacity"
              className="flex justify-between text-sm font-medium text-gray-700 mb-1"
            >
              <span>Opacity</span>
              <span>{opacity}%</span>
            </label>
            <input
              type="range"
              id="opacity"
              min="10"
              max="100"
              value={opacity}
              onChange={(e) => setOpacity(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          
          <div>
            <label 
              htmlFor="rotation"
              className="flex justify-between text-sm font-medium text-gray-700 mb-1"
            >
              <span>Rotation</span>
              <span>{rotation}°</span>
            </label>
            <input
              type="range"
              id="rotation"
              min="0"
              max="360"
              value={rotation}
              onChange={(e) => setRotation(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          
          <button
            onClick={addWatermark}
            disabled={isProcessing || (watermarkType === 'text' && !watermarkText) || (watermarkType === 'image' && !watermarkImage)}
            className="w-full mt-4 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4 mr-2" />
            {isProcessing ? 'Processing...' : 'Add Watermark & Download'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PDFWatermark;