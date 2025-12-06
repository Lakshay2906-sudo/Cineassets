import React from 'react';
import { ViewType } from '../../types';
import { Video, ImageIcon, Mic, ArrowRight, Music2, CheckCircle2 } from 'lucide-react';

interface DashboardProps {
  onChangeView: (view: ViewType) => void;
}

export const DashboardView: React.FC<DashboardProps> = ({ onChangeView }) => {
  const cards = [
    {
      id: ViewType.IMAGE_GEN,
      title: 'Generate Backgrounds',
      description: 'Create unique environments with AI.',
      icon: ImageIcon,
      color: 'bg-purple-500',
      badge: 'Free Tier Ready',
      badgeColor: 'text-green-400 bg-green-500/10'
    },
    {
      id: ViewType.VOICEOVER,
      title: 'AI Voiceovers',
      description: 'Generate professional speech from text.',
      icon: Mic,
      color: 'bg-red-500',
      badge: 'Free Tier Ready',
      badgeColor: 'text-green-400 bg-green-500/10'
    },
    {
      id: ViewType.MUSIC_FX,
      title: 'Music & SFX',
      description: 'Find music or generate custom SFX.',
      icon: Music2,
      color: 'bg-orange-500',
      badge: 'Free Tier Ready',
      badgeColor: 'text-green-400 bg-green-500/10'
    },
    {
      id: ViewType.GREEN_SCREEN,
      title: 'Green Screen Assets',
      description: 'Find royalty-free chroma key footage.',
      icon: Video,
      color: 'bg-green-500',
      badge: 'Free Tier Ready',
      badgeColor: 'text-green-400 bg-green-500/10'
    },
  ];

  return (
    <div className="space-y-10 py-8 animate-fade-in">
      <div className="text-center max-w-2xl mx-auto space-y-6">
        <h1 className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-gray-200 to-gray-500 bg-clip-text text-transparent">
          CineAsset Studio
        </h1>
        <p className="text-gray-400 text-lg">
          Your complete AI-powered video production suite.
        </p>
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-sm">
            <CheckCircle2 className="w-4 h-4" />
            <span>Optimized for Gemini Free Key</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto mt-8">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              onClick={() => onChangeView(card.id)}
              className="group relative bg-gray-900 border border-gray-800 rounded-3xl p-8 text-left hover:border-gray-600 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary-500/10 flex flex-col h-72"
            >
              <div className="flex justify-between items-start mb-6">
                 <div className={`w-14 h-14 rounded-2xl ${card.color} bg-opacity-20 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <Icon className={`w-7 h-7 ${card.color.replace('bg-', 'text-')}`} />
                 </div>
                 {card.badge && (
                     <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md border border-white/5 ${card.badgeColor}`}>
                         {card.badge}
                     </span>
                 )}
              </div>
              
              <h3 className="text-2xl font-bold text-gray-100 mb-2">{card.title}</h3>
              <p className="text-gray-400 text-sm mb-auto leading-relaxed">{card.description}</p>
              
              <div className="flex items-center text-sm font-medium text-gray-500 group-hover:text-white transition-colors mt-6 pt-6 border-t border-gray-800 group-hover:border-gray-700">
                Launch Tool <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};