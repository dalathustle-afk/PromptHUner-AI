import React, { useState } from 'react';
import { generateImage } from '../services/geminiService';
import { Image as ImageIcon, Download, Loader2, Sparkles } from 'lucide-react';

interface StudioImageProps {
  initialPrompt?: string;
}

export const StudioImage: React.FC<StudioImageProps> = ({ initialPrompt = '' }) => {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const b64 = await generateImage(prompt);
      setGeneratedImage(b64);
    } catch (err: any) {
      setError(err.message || 'Tạo ảnh thất bại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-white flex items-center justify-center gap-3">
          <ImageIcon className="text-indigo-400" />
          Studio Ảnh
        </h2>
        <p className="text-slate-400">Sử dụng mô hình Gemini 2.5 Flash Image</p>
      </div>

      <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl">
        <div className="space-y-4">
          <label className="block text-sm font-medium text-slate-300">Nhập Prompt Của Bạn</label>
          <textarea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full h-32 bg-slate-900 border border-slate-700 rounded-xl p-4 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            placeholder="Mô tả hình ảnh bạn muốn tạo..."
          />
          
          <div className="flex justify-end">
            <button
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              className={`flex items-center space-x-2 px-8 py-3 rounded-xl font-bold text-white transition-all transform active:scale-95 ${
                loading ? 'bg-indigo-800 cursor-not-allowed' : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-500/25'
              }`}
            >
              {loading ? (
                <><Loader2 className="animate-spin" size={20} /> <span>Đang Tạo...</span></>
              ) : (
                <><Sparkles size={20} /> <span>Tạo Hình Ảnh</span></>
              )}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-200 p-4 rounded-xl text-center">
          {error}
        </div>
      )}

      {generatedImage && (
        <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700 animate-slide-up">
           <div className="aspect-square w-full max-w-lg mx-auto relative rounded-xl overflow-hidden group">
             <img src={generatedImage} alt="Generated" className="w-full h-full object-cover" />
             <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
               <a 
                 href={generatedImage} 
                 download={`gemini-art-${Date.now()}.png`}
                 className="bg-white text-slate-900 px-6 py-2 rounded-full font-bold flex items-center space-x-2 hover:bg-slate-200 transition-colors"
               >
                 <Download size={18} />
                 <span>Tải Ảnh PNG</span>
               </a>
             </div>
           </div>
        </div>
      )}
    </div>
  );
};