import React, { useState } from 'react';
import { optimizePrompt } from '../services/geminiService';
import { Sparkles, ArrowRight, Check, Copy, Loader2 } from 'lucide-react';

interface OptimizerProps {
  initialPrompt?: string;
}

export const Optimizer: React.FC<OptimizerProps> = ({ initialPrompt = '' }) => {
  const [inputPrompt, setInputPrompt] = useState(initialPrompt);
  const [instructions, setInstructions] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleOptimize = async () => {
    if (!inputPrompt.trim()) return;
    setLoading(true);
    try {
      const optimized = await optimizePrompt(inputPrompt, instructions || "Hãy làm cho nó rõ ràng hơn, chi tiết hơn và ngôn ngữ tự nhiên hơn.");
      setResult(optimized);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-140px)]">
      {/* Input Column */}
      <div className="flex flex-col space-y-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <span className="bg-slate-700 rounded-full w-8 h-8 flex items-center justify-center text-sm">1</span>
          Prompt Gốc
        </h2>
        <textarea
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
          className="flex-1 w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white resize-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          placeholder="Dán prompt thô của bạn vào đây (Tiếng Anh hoặc Tiếng Việt)..."
        />
        
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-400">Yêu Cầu Cải Thiện (Tùy Chọn)</label>
          <input
            type="text"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="Ví dụ: 'Làm cho nó hài hước', 'Chuyên nghiệp hơn'..."
          />
        </div>

        <button
          onClick={handleOptimize}
          disabled={loading || !inputPrompt.trim()}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {loading ? 'Đang Xử Lý...' : 'Tối Ưu Ngay'}
        </button>
      </div>

      {/* Output Column */}
      <div className="flex flex-col space-y-4">
         <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <span className="bg-indigo-600 rounded-full w-8 h-8 flex items-center justify-center text-sm">2</span>
          Kết Quả (Tiếng Việt)
        </h2>
        
        <div className="flex-1 bg-slate-900 border border-slate-700 rounded-xl p-6 relative group">
          {result ? (
            <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">{result}</p>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-600">
              <Sparkles size={48} className="mb-4 opacity-20" />
              <p>Prompt đã tối ưu và dịch sang Tiếng Việt sẽ hiển thị ở đây.</p>
            </div>
          )}

          {result && (
            <button
              onClick={() => navigator.clipboard.writeText(result)}
              className="absolute top-4 right-4 p-2 bg-slate-800 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
              title="Sao chép"
            >
              <Copy size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};