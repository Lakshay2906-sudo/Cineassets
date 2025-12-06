import React from 'react';
import { ViewType } from '../types';
import { LayoutGrid, Image as ImageIcon, Mic, Video, Music2 } from 'lucide-react';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange }) => {
  const navItems = [
    { id: ViewType.DASHBOARD, label: 'Dashboard', icon: LayoutGrid },
    { id: ViewType.IMAGE_GEN, label: 'AI Backgrounds', icon: ImageIcon },
    { id: ViewType.GREEN_SCREEN, label: 'Green Screen', icon: Video },
    { id: ViewType.MUSIC_FX, label: 'Music & SFX', icon: Music2 },
    { id: ViewType.VOICEOVER, label: 'Voiceover', icon: Mic },
  ];

  return (
    <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col h-full shrink-0">
      <div className="p-6">
        <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">Studio Tools</div>
        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-600/10 text-primary-500 border border-primary-600/20'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-gray-100'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-primary-500' : ''}`} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-6 border-t border-gray-800">
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-4 border border-gray-700">
          <p className="text-xs text-gray-400 mb-2">Free Plan Active</p>
          <div className="w-full bg-gray-700 h-1.5 rounded-full mb-2">
            <div className="w-3/4 bg-primary-500 h-1.5 rounded-full"></div>
          </div>
          <p className="text-[10px] text-gray-500">Unlimited credits</p>
        </div>
      </div>
    </aside>
  );
};