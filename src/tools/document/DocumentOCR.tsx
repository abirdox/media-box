import React, { useState } from 'react';
import Tesseract from 'tesseract.js';
import { FileText, Download } from 'lucide-react';

interface DocumentOCRProps {
  file: File;
}

const DocumentOCR = ({ file }: DocumentOCRProps) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [extractedText, setExtractedText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const processImage = async () => {
    setIsProcessing(true);
    setProgress(0);
    setExtractedText('');
    setError(null);

    const imageUrl = URL.createObjectURL(file);

    try {
      const { data } = await Tesseract.recognize(imageUrl, 'eng', {
        logger: m => {
          if (m.status === 'recognizing text') {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });

      setExtractedText(data.text);
    } catch (err) {
      console.error('OCR Error:', err);
      setError('Failed to extract text from the document.');
    } finally {
      URL.revokeObjectURL(imageUrl); // Clean up
      setIsProcessing(false);
    }
  };

  const downloadText = () => {
    const blob = new Blob([extractedText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${file.name.split('.')[0]}-ocr.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-medium text-gray-900">Extract Text (OCR)</h3>
            <p className="text-sm text-gray-500">Extract text from images using OCR</p>
          </div>
          <FileText className="w-8 h-8 text-indigo-600" />
        </div>

        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <button
              onClick={processImage}
              disabled={isProcessing}
              className="flex-1 inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isProcessing ? `Processing (${progress}%)` : 'Extract Text'}
            </button>

            {extractedText && (
              <button
                onClick={downloadText}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </button>
            )}
          </div>

          {error && <div className="text-red-500 text-sm">{error}</div>}

          {extractedText && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Extracted Text
              </label>
              <textarea
                value={extractedText}
                readOnly
                className="w-full h-64 resize-none p-3 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentOCR;
