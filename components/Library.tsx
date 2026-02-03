import React, { useState } from 'react';
import { PromptItem, PromptCategory } from '../types';
import { Copy, Tag, ExternalLink, ArrowRight } from 'lucide-react';

interface LibraryProps {
  prompts: PromptItem[];
  onSelectPrompt: (prompt: PromptItem, action: 'image' | 'video' | 'optimize') => void;
}

export const Library: React.FC<LibraryProps> = ({ prompts, onSelectPrompt }) => {
  const [filter, setFilter] = useState<string>('All');
  const [search, setSearch] = useState('');

  const filtered = prompts.filter(p => {
    const matchesCat = filter === 'All' || p.category === filter;
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) || 
                          p.content.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-white">Thư Viện Prompt</h2>
        
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
          <input
            type="text"
            placeholder="Tìm kiếm nội dung..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 min-w-[250px]"
          />
          <select 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="All">Tất Cả Danh Mục</option>
            {Object.values(PromptCategory).map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 overflow-y-auto pb-20">
        {filtered.map(prompt => (
          <div key={prompt.id} className="bg-slate-800 rounded-xl border border-slate-700 p-5 flex flex-col hover:border-indigo-500/50 transition-colors group">
            <div className="flex justify-between items-start mb-3">
              <span className="px-2 py-1 rounded bg-indigo-500/10 text-indigo-400 text-xs font-semibold">
                {prompt.category}
              </span>
              {prompt.source && (
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <ExternalLink size={10} /> {prompt.source}
                </span>
              )}
            </div>
            
            <h3 className="font-bold text-lg text-slate-100 mb-2">{prompt.title}</h3>
            <p className="text-slate-400 text-sm line-clamp-3 mb-4 flex-1">
              {prompt.content}
            </p>

            <div className="flex flex-wrap gap-2 mb-4">
              {prompt.tags.map(tag => (
                <span key={tag} className="text-xs text-slate-500 bg-slate-900 px-2 py-1 rounded">
                  #{tag}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-700">
              <button 
                onClick={() => navigator.clipboard.writeText(prompt.content)}
                className="text-slate-400 hover:text-white p-2 hover:bg-slate-700 rounded-lg transition-colors"
                title="Sao chép nội dung"
              >
                <Copy size={16} />
              </button>
              
              <div className="flex gap-2">
                 <button 
                  onClick={() => onSelectPrompt(prompt, 'optimize')}
                  className="px-3 py-1.5 text-xs bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                >
                  Tối Ưu Hóa
                </button>
                <button 
                  onClick={() => onSelectPrompt(prompt, 'image')}
                  className="px-3 py-1.5 text-xs bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors"
                >
                  Tạo Ảnh
                </button>
                <button 
                  onClick={() => onSelectPrompt(prompt, 'video')}
                  className="px-3 py-1.5 text-xs bg-pink-600 hover:bg-pink-500 text-white rounded-lg transition-colors"
                >
                  Tạo Video
                </button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-20 text-slate-500">
            Không tìm thấy prompt nào phù hợp với từ khóa của bạn.
          </div>
        )}
      </div>
    </div>
  );
};