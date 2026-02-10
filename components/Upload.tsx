
import React, { useState, useRef } from 'react';
import { Camera, Check, X, ArrowLeft } from 'lucide-react';
import { getDrawingFeedback } from '../services/geminiService';

interface UploadProps {
  onCancel: () => void;
  onSubmit: (image: string, feedback: string) => void;
}

const Upload: React.FC<UploadProps> = ({ onCancel, onSubmit }) => {
  const [image, setImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCapture = () => {
    fileInputRef.current?.click();
  };

  const handleUpload = async () => {
    if (!image) return;
    setIsSubmitting(true);
    const prompt = localStorage.getItem('today_prompt') || "Daily Practice";
    const feedback = await getDrawingFeedback(prompt);
    onSubmit(image, feedback);
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#121212] p-6 pb-24 flex flex-col max-w-md mx-auto transition-colors">
      <div className="flex items-center mb-8">
        <button onClick={onCancel} className="p-2 -ml-2 text-gray-400 dark:text-gray-500">
          <ArrowLeft size={24} />
        </button>
        <h1 className="flex-1 text-center font-bold text-xl text-gray-800 dark:text-gray-100 pr-8">Submit Your Art</h1>
      </div>

      <div className="flex-1 flex flex-col justify-center space-y-8">
        {!image ? (
          <div className="space-y-4">
            <div 
              onClick={handleCapture}
              className="aspect-square border-4 border-dashed border-gray-100 dark:border-gray-800 rounded-[2rem] flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/20 transition-colors"
            >
              <div className="w-16 h-16 bg-orange-50 dark:bg-orange-900/20 rounded-full flex items-center justify-center text-orange-500 dark:text-orange-400">
                <Camera size={32} />
              </div>
              <p className="text-gray-400 dark:text-gray-500 font-bold">Snap a photo or pick from gallery</p>
              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*" 
                onChange={handleFileChange} 
                className="hidden" 
              />
            </div>
            <p className="text-center text-sm text-gray-400 dark:text-gray-500 italic">
              Don't worry about perfection. Every stroke counts!
            </p>
          </div>
        ) : (
          <div className="space-y-6 animate-in zoom-in-95">
            <div className="relative aspect-square rounded-[2rem] overflow-hidden shadow-2xl dark:shadow-none border border-gray-100 dark:border-gray-800">
              <img src={image} alt="Your artwork" className="w-full h-full object-cover" />
              <button 
                onClick={() => setImage(null)}
                className="absolute top-4 right-4 bg-white/80 dark:bg-black/50 backdrop-blur p-2 rounded-full text-red-500 dark:text-red-400 shadow-lg"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="flex gap-4">
              <button
                disabled={isSubmitting}
                onClick={handleUpload}
                className="flex-1 bg-green-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-green-100 dark:shadow-none disabled:opacity-50 active:scale-95 transition-all"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Finishing Turn...
                  </span>
                ) : (
                  <>
                    <Check size={20} />
                    Confirm Submission
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Upload;
