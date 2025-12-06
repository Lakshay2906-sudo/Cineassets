import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { GreenScreenView } from './components/views/GreenScreenView';
import { ImageGenView } from './components/views/ImageGenView';
import { AudioView } from './components/views/AudioView';
import { MusicFxView } from './components/views/MusicFxView';
import { DashboardView } from './components/views/DashboardView';
import { ViewType } from './types';
import { Zap } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>(ViewType.DASHBOARD);

  const renderView = () => {
    switch (currentView) {
      case ViewType.GREEN_SCREEN:
        return <GreenScreenView />;
      case ViewType.IMAGE_GEN:
        return <ImageGenView />;
      case ViewType.VOICEOVER:
        return <AudioView />;
      case ViewType.MUSIC_FX:
        return <MusicFxView />;
      case ViewType.DASHBOARD:
      default:
        return <DashboardView onChangeView={setCurrentView} />;
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-gray-950 text-white">
      {/* Sidebar Navigation */}
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <header className="h-16 border-b border-gray-800 flex items-center justify-between px-8 bg-gray-900/50 backdrop-blur-md sticky top-0 z-10 shrink-0">
          <div className="flex items-center gap-3">
            <Zap className="text-yellow-400 w-5 h-5" />
            <h1 className="text-xl font-bold tracking-tight text-gray-100">
              CineAsset <span className="text-primary-500">Studio</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-xs font-mono text-gray-500 bg-gray-800 px-3 py-1 rounded-full">
              v2.5-Lite
            </div>
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-500 to-purple-500 border border-white/20"></div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
          <div className="max-w-7xl mx-auto h-full">
            {renderView()}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;