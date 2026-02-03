import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { Dashboard } from './components/Dashboard';
import { Library } from './components/Library';
import { StudioImage } from './components/StudioImage';
import { StudioVideo } from './components/StudioVideo';
import { Optimizer } from './components/Optimizer';
import { PromptItem } from './types';
import { researchPrompts } from './services/geminiService';

const generateId = () => Math.random().toString(36).substr(2, 9);
const AUTO_UPDATE_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [prompts, setPrompts] = useState<PromptItem[]>([]);
  const [lastUpdated, setLastUpdated] = useState<number>(0);
  const [isResearching, setIsResearching] = useState(false);
  
  // Shared state for transferring prompt to studio
  const [activePrompt, setActivePrompt] = useState<string>('');

  // Load from local storage
  useEffect(() => {
    const savedPrompts = localStorage.getItem('ph_prompts');
    const savedLastUpdate = localStorage.getItem('ph_last_update');
    
    if (savedPrompts) setPrompts(JSON.parse(savedPrompts));
    
    const lastTime = savedLastUpdate ? parseInt(savedLastUpdate, 10) : 0;
    setLastUpdated(lastTime);
    
    // Check immediately on load
    checkAutoUpdate(lastTime);
  }, []);

  // Continuous background check
  useEffect(() => {
    const interval = setInterval(() => {
      checkAutoUpdate(lastUpdated);
    }, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [lastUpdated, isResearching]);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('ph_prompts', JSON.stringify(prompts));
    localStorage.setItem('ph_last_update', lastUpdated.toString());
  }, [prompts, lastUpdated]);

  const checkAutoUpdate = (last: number) => {
    if (isResearching) return;

    const now = Date.now();
    const timeSinceUpdate = now - last;

    // If more than interval has passed, trigger update
    if (timeSinceUpdate > AUTO_UPDATE_INTERVAL_MS) {
      console.log("Auto-update interval reached. Triggering research...");
      performResearch();
    }
  };

  const performResearch = async () => {
    setIsResearching(true);
    try {
      const newRawPrompts = await researchPrompts();
      
      const formattedPrompts: PromptItem[] = newRawPrompts.map(p => ({
        ...p,
        id: generateId(),
        dateAdded: Date.now(),
        isFavorite: false
      }));

      setPrompts(prevPrompts => {
        // Filter out duplicates based on content to prevent spamming the list with identical prompts
        // while preserving all existing data as requested.
        const uniqueNew = formattedPrompts.filter(
            nP => !prevPrompts.some(eP => eP.content === nP.content)
        );
        return [...uniqueNew, ...prevPrompts];
      });
      
      setLastUpdated(Date.now());
    } catch (error) {
      console.error("Research failed", error);
    } finally {
      setIsResearching(false);
    }
  };

  const handlePromptSelect = (prompt: PromptItem, action: 'image' | 'video' | 'optimize') => {
    setActivePrompt(prompt.content);
    if (action === 'image') setCurrentView('studio-image');
    if (action === 'video') setCurrentView('studio-video');
    if (action === 'optimize') setCurrentView('optimizer');
  };

  // Render view
  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard 
          prompts={prompts} 
          lastUpdated={lastUpdated} 
          triggerResearch={performResearch} 
          isResearching={isResearching} 
        />;
      case 'research':
        // Reuse Dashboard for research status
        return <Dashboard 
          prompts={prompts} 
          lastUpdated={lastUpdated} 
          triggerResearch={performResearch} 
          isResearching={isResearching} 
        />;
      case 'library':
        return <Library prompts={prompts} onSelectPrompt={handlePromptSelect} />;
      case 'studio-image':
        return <StudioImage initialPrompt={activePrompt} />;
      case 'studio-video':
        return <StudioVideo initialPrompt={activePrompt} />;
      case 'optimizer':
        return <Optimizer initialPrompt={activePrompt} />;
      default:
        return <Dashboard 
          prompts={prompts} 
          lastUpdated={lastUpdated} 
          triggerResearch={performResearch} 
          isResearching={isResearching} 
        />;
    }
  };

  return (
    <div className="flex bg-slate-950 min-h-screen text-slate-200">
      <Navigation currentView={currentView} setCurrentView={setCurrentView} />
      
      <main className="flex-1 ml-64 p-8 overflow-y-auto h-screen">
        <div className="max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;