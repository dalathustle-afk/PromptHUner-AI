import React from 'react';
import { LayoutDashboard, Library, Sparkles, Video, Image as ImageIcon, Settings, Search } from 'lucide-react';

interface NavigationProps {
  currentView: string;
  setCurrentView: (view: string) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentView, setCurrentView }) => {
  const navItems = [
    { id: 'dashboard', label: 'Tổng Quan', icon: LayoutDashboard },
    { id: 'research', label: 'Tự Động Tìm Kiếm', icon: Search },
    { id: 'library', label: 'Thư Viện Prompt', icon: Library },
    { id: 'studio-image', label: 'Studio Ảnh', icon: ImageIcon },
    { id: 'studio-video', label: 'Studio Video', icon: Video },
    { id: 'optimizer', label: 'Tối Ưu Hóa', icon: Sparkles },
  ];

  return (
    <div className="w-64 bg-slate-900 border-r border-slate-800 h-screen flex flex-col fixed left-0 top-0">
      <div className="p-6">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
          PromptHunter
        </h1>
        <p className="text-xs text-slate-500 mt-1">Nghiên cứu AI hàng ngày</p>
      </div>
      
      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
              currentView === item.id
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <item.icon size={20} />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>
      
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center space-x-3 text-slate-500 text-sm">
          <Settings size={16} />
          <span>v1.0.0 • Chạy trên Gemini</span>
        </div>
      </div>
    </div>
  );
};