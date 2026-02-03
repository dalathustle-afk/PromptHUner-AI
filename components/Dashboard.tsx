import React, { useEffect, useState } from 'react';
import { PromptItem, PromptCategory } from '../types';
import { Clock, Database, TrendingUp, Zap } from 'lucide-react';

interface DashboardProps {
  prompts: PromptItem[];
  lastUpdated: number;
  triggerResearch: () => void;
  isResearching: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({ prompts, lastUpdated, triggerResearch, isResearching }) => {
  const [statusText, setStatusText] = useState<string>('Đã cập nhật');

  useEffect(() => {
    const updateStatus = () => {
        const now = Date.now();
        const diff = now - lastUpdated;
        const minutes = Math.floor(diff / (1000 * 60));
        
        if (lastUpdated === 0) {
            setStatusText("Chưa cập nhật");
        } else if (minutes < 1) {
            setStatusText("Vừa cập nhật xong");
        } else if (minutes >= 5) {
            setStatusText("Sắp cập nhật tự động");
        } else {
            setStatusText(`Cập nhật ${minutes} phút trước`);
        }
    };
    
    updateStatus();
    const timer = setInterval(updateStatus, 10000); // Check every 10 seconds for smoother UI
    return () => clearInterval(timer);
  }, [lastUpdated]);

  const categoryCounts = Object.values(PromptCategory).map(cat => ({
    name: cat,
    count: prompts.filter(p => p.category === cat).length
  })).sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-white">Trung Tâm Điều Hành</h2>
          <p className="text-slate-400 mt-1">Tổng quan dữ liệu Prompt AI</p>
        </div>
        <button
          onClick={triggerResearch}
          disabled={isResearching}
          className={`flex items-center space-x-2 px-6 py-3 rounded-full font-bold transition-all ${
            isResearching 
              ? 'bg-slate-700 cursor-not-allowed text-slate-400'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
          }`}
        >
          <Zap size={20} className={isResearching ? "animate-spin" : ""} />
          <span>{isResearching ? 'Đang Quét & Dịch...' : 'Quét Ngay Lập Tức'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-400 font-medium">Tổng Số Prompt</h3>
            <Database className="text-indigo-400" />
          </div>
          <p className="text-4xl font-bold text-white">{prompts.length}</p>
        </div>
        
        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-400 font-medium">Trạng Thái Tự Động</h3>
            <Clock className="text-emerald-400" />
          </div>
          <p className="text-3xl font-bold text-white font-mono">{statusText}</p>
          <p className="text-xs text-slate-500 mt-2">Tự động quét mỗi 5 phút</p>
        </div>

        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-400 font-medium">Lần Quét Cuối</h3>
            <TrendingUp className="text-cyan-400" />
          </div>
          <p className="text-lg font-semibold text-white">
            {lastUpdated > 0 ? new Date(lastUpdated).toLocaleString('vi-VN') : 'Chưa có dữ liệu'}
          </p>
        </div>
      </div>

      <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6">
        <h3 className="text-xl font-bold text-white mb-6">Phân Bố Theo Danh Mục</h3>
        <div className="space-y-4">
          {categoryCounts.map((cat) => (
            <div key={cat.name} className="relative">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-300">{cat.name}</span>
                <span className="text-slate-400">{cat.count}</span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-indigo-500 rounded-full"
                  style={{ width: `${(cat.count / (prompts.length || 1)) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};