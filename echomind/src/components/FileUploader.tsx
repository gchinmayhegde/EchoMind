import { useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { db } from '../db/database';
import { extractTextFromPDF } from '../utils/pdfProcessor';

export const FileUploader = () => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.type !== "application/pdf") {
      alert("Please upload a valid PDF file.");
      return;
    }

    try {
      setIsProcessing(true);
      const extractedText = await extractTextFromPDF(file);

      await db.documents.add({
        title: file.name,
        content: extractedText,
        category: 'Uncategorized',
        createdAt: Date.now(),
      });

      //console.log("Document indexed successfully!");
      //console.log("extractedText:", extractedText);

    } catch (error) {
      console.error("Extraction failed:", error);
      alert("Failed to process PDF.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
      isProcessing ? 'border-blue-500 bg-blue-500/5' : 'border-slate-700 hover:border-slate-500'
    }`}>
      <input 
        type="file" 
        id="file-upload" 
        className="hidden" 
        onChange={handleUpload} 
        disabled={isProcessing}
        accept=".pdf"
      />
      <label htmlFor="file-upload" className={`flex flex-col items-center gap-2 ${isProcessing ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
        {isProcessing ? (
          <>
            <Loader2 className="text-blue-400 animate-spin" size={32} />
            <span className="text-slate-300 font-medium">Extracting knowledge...</span>
          </>
        ) : (
          <>
            <Upload className="text-blue-400" size={32} />
            <span className="text-slate-300 font-medium">Click to upload or drag a PDF</span>
          </>
        )}
      </label>
    </div>
  );
};