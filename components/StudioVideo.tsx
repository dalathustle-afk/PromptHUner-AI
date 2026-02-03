import React, { useState } from 'react';
import { generateVideo } from '../services/geminiService';
import { Video, Loader2, PlayCircle, KeyRound, ExternalLink } from 'lucide-react';

interface StudioVideoProps {
  initialPrompt?: string;
}

export const StudioVideo: React.FC<StudioVideoProps> = ({ initialPrompt = '' }) => {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleSelectKey = async () => {
    try {
      if (window.aistudio && window.aistudio.openSelectKey) {
        await window.aistudio.openSelectKey();
      } else {
        setError("Việc chọn AI Studio Key không được hỗ trợ trong môi trường này.");
      }
    } catch (e) {
      console.error(e);
      setError("Không thể mở trình chọn key.");
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    setVideoUrl(null);
    setStatus('Đang khởi tạo mô hình Veo...');

    try {
      // Small delay to allow UI to update status
      await new Promise(r => setTimeout(r, 100)); 
      
      setStatus('Đang tạo video (có thể mất 1-2 phút)...');
      const url = await generateVideo(prompt);
      setVideoUrl(url);
    } catch (err: any) {
      setError(err.message || 'Tạo video thất bại.');
    } finally {
      setLoading(false);
      setStatus('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-white flex items-center justify-center gap-3">
          <Video className="text-pink-400" />
          Studio Video
        </h2>
        <p className="text-slate-400">Sử dụng mô hình Veo 3.1 Fast Generate</p>
      </div>

      <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl relative overflow-hidden">
        {/* API Key CTA Overlay for Veo specifically */}
        <div className="absolute top-4 right-4 z-10">
             <button 
                onClick={handleSelectKey}
                className="flex items-center space-x-2 text-xs text-slate-400 hover:text-white bg-slate-700/50 hover:bg-slate-600 p-2 rounded-lg transition-colors border border-slate-600"
             >
                <KeyRound size={14} />
                <span>Quản Lý API Key</span>
             </button>
        </div>

        <div className="space-y-4 mt-4">
          <label className="block text-sm font-medium text-slate-300">Nhập Prompt Cho Video</label>
          <textarea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full h-32 bg-slate-900 border border-slate-700 rounded-xl p-4 text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
            placeholder="Ví dụ: Một hình ba chiều neon của một con mèo đang lái xe tốc độ cao..."
          />
          
          <div className="flex justify-between items-center">
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1">
               <ExternalLink size={10} /> Yêu cầu API Key trả phí
            </a>
            <button
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              className={`flex items-center space-x-2 px-8 py-3 rounded-xl font-bold text-white transition-all transform active:scale-95 ${
                loading ? 'bg-pink-900 cursor-not-allowed' : 'bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 shadow-lg shadow-pink-500/25'
              }`}
            >
              {loading ? (
                <><Loader2 className="animate-spin" size={20} /> <span>{status || 'Đang Xử Lý'}</span></>
              ) : (
                <><PlayCircle size={20} /> <span>Tạo Video</span></>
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

      {videoUrl && (
        <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700 animate-slide-up">
           <video 
             controls 
             autoPlay 
             loop 
             className="w-full rounded-xl shadow-2xl border border-slate-600"
             src={videoUrl}
           />
           <div className="mt-4 text-center">
              <a href={videoUrl} download="veo-video.mp4" className="text-pink-400 hover:text-pink-300 text-sm font-medium">Tải Video</a>
           </div>
        </div>
      )}
    </div>
  );
};