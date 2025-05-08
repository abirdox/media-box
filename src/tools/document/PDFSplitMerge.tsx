import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, Plus, Trash2 } from 'lucide-react';
import FileDropzone from '../../components/FileDropzone';

interface PDFSplitMergeProps {
  file: File;
}

const PDFSplitMerge = ({ file }: PDFSplitMergeProps) => {
  const [additionalFiles, setAdditionalFiles] = useState<File[]>([]);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [numPages, setNumPages] = useState(0);
  
  const loadPDFInfo = async () => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      setNumPages(pdfDoc.getPageCount());
    } catch (error) {
      console.error('Error loading PDF:', error);
    }
  };
  
  React.useEffect(() => {
    loadPDFInfo();
  }, [file]);
  
  const handleAdditionalFiles = (files: File[]) => {
    setAdditionalFiles(prev => [...prev, ...files]);
  };
  
  const removeFile = (index: number) => {
    setAdditionalFiles(prev => prev.filter((_, i) => i !== index));
  };
  
  const togglePage = (pageNum: number) => {
    setSelectedPages(prev => 
      prev.includes(pageNum)
        ? prev.filter(p => p !== pageNum)
        : [...prev, pageNum].sort((a, b) => a - b)
    );
  };
  
  const mergePDFs = async () => {
    setIsProcessing(true);
    
    try {
      const mergedPdf = await PDFDocument.create();
      
      // Add pages from the main file
      const mainPdfBytes = await file.arrayBuffer();
      const mainPdf = await PDFDocument.load(mainPdfBytes);
      const mainPages = await mergedPdf.copyPages(mainPdf, mainPdf.getPageIndices());
      mainPages.forEach(page => mergedPdf.addPage(page));
      
      // Add pages from additional files
      for (const additionalFile of additionalFiles) {
        const pdfBytes = await additionalFile.arrayBuffer();
        const pdf = await PDFDocument.load(pdfBytes);
        const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        pages.forEach(page => mergedPdf.addPage(page));
      }
      
      const mergedPdfBytes = await mergedPdf.save();
      const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = 'merged.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error merging PDFs:', error);
    } finally {
      setIsProcessing(false);
    }
  };
  
  const splitPDF = async () => {
    if (selectedPages.length === 0) return;
    
    setIsProcessing(true);
    
    try {
      const pdfBytes = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(pdfBytes);
      const newPdf = await PDFDocument.create();
      
      for (const pageNum of selectedPages) {
        const [page] = await newPdf.copyPages(pdfDoc, [pageNum - 1]);
        newPdf.addPage(page);
      }
      
      const newPdfBytes = await newPdf.save();
      const blob = new Blob([newPdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = 'split.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error splitting PDF:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Merge PDFs</h3>
            <div className="space-y-4">
              <div className="border rounded-lg p-4 bg-gray-50">
                <p className="text-sm font-medium text-gray-700">Main PDF</p>
                <p className="text-sm text-gray-500">{file.name}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Additional PDFs</p>
                <FileDropzone
                  onFilesAccepted={handleAdditionalFiles}
                  acceptedFileTypes=".pdf"
                  maxFiles={5}
                  description="Drag & drop additional PDFs here"
                />
                
                {additionalFiles.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {additionalFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm text-gray-600">{file.name}</span>
                        <button
                          onClick={() => removeFile(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <button
                onClick={mergePDFs}
                disabled={isProcessing || additionalFiles.length === 0}
                className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4 mr-2" />
                {isProcessing ? 'Processing...' : 'Merge PDFs'}
              </button>
            </div>
          </div>
          
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Split PDF</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Select Pages</p>
                <div className="grid grid-cols-8 gap-2">
                  {Array.from({ length: numPages }, (_, i) => i + 1).map(pageNum => (
                    <button
                      key={pageNum}
                      onClick={() => togglePage(pageNum)}
                      className={`p-2 text-sm font-medium rounded ${
                        selectedPages.includes(pageNum)
                          ? 'bg-indigo-100 text-indigo-700 border border-indigo-300'
                          : 'bg-gray-100 text-gray-700 border border-gray-200'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}
                </div>
              </div>
              
              <button
                onClick={splitPDF}
                disabled={isProcessing || selectedPages.length === 0}
                className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4 mr-2" />
                {isProcessing ? 'Processing...' : 'Extract Selected Pages'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PDFSplitMerge;