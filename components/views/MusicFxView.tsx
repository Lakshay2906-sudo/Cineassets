import React, { useState, useEffect } from 'react';
import { Search, Music, Mic2, ExternalLink, Loader2, Heart, Trash2, Bookmark, Wand2, PlayCircle, AlertCircle } from 'lucide-react';
import { searchWebAssets, generateSoundEffect } from '../../services/geminiService';
import { StorageService } from '../../services/storageService';
import { SearchResult, GeneratedAsset } from '../../types';

export const MusicFxView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'search' | 'generate' | 'library'>('search');
  const [query, setQuery] = useState('');
  const [type, setType] = useState<'audio' | 'sfx'>('audio');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [savedAssets, setSavedAssets] = useState<GeneratedAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Generation State
  const [genPrompt, setGenPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    loadSavedAssets();
  }, []);

  const loadSavedAssets = async () => {
      const assets = await StorageService.getMusicFx();
      setSavedAssets(assets);
  }

  // --- SEARCH HANDLER ---
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setResults([]);

    try {
        const typeQuery = type === 'audio' ? 'royalty free background music' : 'sound effect high quality';
        // Improved query to ask for filetypes
        const contextQuery = `${query} ${typeQuery}`;
        
        const data = await searchWebAssets(contextQuery, 'audio');
        setResults(data);
        if (data.length === 0) {
            setError("No audio assets found. Try a broader term.");
        }
    } catch (err) {
        setError("Failed to fetch audio assets.");
    } finally {
        setLoading(false);
    }
  };

  // --- GENERATION HANDLER ---
  const handleGenerate = async () => {
      if (!genPrompt.trim()) return;
      setIsGenerating(true);
      try {
          const asset = await generateSoundEffect(genPrompt);
          await StorageService.saveMusicFx(asset);
          setSavedAssets(prev => [asset, ...prev]);
          alert('Generated and Saved to Library!');
          setGenPrompt('');
          setActiveTab('library');
      } catch (err: any) {
          alert('Generation failed: ' + err.message);
      } finally {
          setIsGenerating(false);
      }
  }

  const handleSave = async (result: SearchResult) => {
      const asset: GeneratedAsset = {
          id: crypto.randomUUID(),
          type: 'audio',
          data: result.url,
          prompt: result.title,
          createdAt: Date.now()
      };
      await StorageService.saveMusicFx(asset);
      await loadSavedAssets();
      alert('Saved to audio library!');
  }

  const handleDelete = async (id: string) => {
      if(confirm('Remove from library?')) {
          await StorageService.deleteMusicFx(id);
          await loadSavedAssets();
      }
  }

  return (
    <div className="space-y-6 animate-fade-in h-full flex flex-col">
       {/* Tabs */}
      <div className="flex gap-4 border-b border-gray-800 pb-2">
          <button
            onClick={() => setActiveTab('search')}
            className={`pb-2 px-4 text-sm font-medium transition-colors relative ${activeTab === 'search' ? 'text-orange-500' : 'text-gray-400 hover:text-white'}`}
          >
            Find Audio
            {activeTab === 'search' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-orange-500 rounded-t-full"></div>}
          </button>
          <button
            onClick={() => setActiveTab('generate')}
            className={`pb-2 px-4 text-sm font-medium transition-colors relative ${activeTab === 'generate' ? 'text-orange-500' : 'text-gray-400 hover:text-white'}`}
          >
            Generate AI Audio
            {activeTab === 'generate' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-orange-500 rounded-t-full"></div>}
          </button>
          <button
            onClick={() => setActiveTab('library')}
            className={`pb-2 px-4 text-sm font-medium transition-colors relative ${activeTab === 'library' ? 'text-orange-500' : 'text-gray-400 hover:text-white'}`}
          >
            Audio Library ({savedAssets.length})
            {activeTab === 'library' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-orange-500 rounded-t-full"></div>}
          </button>
      </div>

      {activeTab === 'search' ? (
        <>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shrink-0">
                <div className="flex items-center gap-3 mb-6">
                    <div className={`p-2 rounded-lg ${type === 'audio' ? 'bg-orange-500/10' : 'bg-blue-500/10'}`}>
                        {type === 'audio' ? <Music className="w-5 h-5 text-orange-500" /> : <Mic2 className="w-5 h-5 text-blue-500" />}
                    </div>
                    <h2 className="text-2xl font-bold">Audio Asset Finder</h2>
                </div>
                
                <div className="flex gap-4 mb-4">
                    <button 
                        onClick={() => setType('audio')}
                        className={`flex-1 py-3 rounded-xl font-medium transition-all ${type === 'audio' ? 'bg-orange-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                    >
                        Background Music
                    </button>
                    <button 
                        onClick={() => setType('sfx')}
                        className={`flex-1 py-3 rounded-xl font-medium transition-all ${type === 'sfx' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                    >
                        Sound Effects
                    </button>
                </div>

                <form onSubmit={handleSearch} className="relative">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={type === 'audio' ? "E.g. Cinematic suspense, Lo-fi chill..." : "E.g. Laser blast, Rain on roof..."}
                    className="w-full bg-gray-950 border border-gray-700 text-gray-100 pl-12 pr-4 py-4 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all placeholder-gray-600"
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                <button 
                    type="submit"
                    disabled={loading}
                    className="absolute right-2 top-2 bottom-2 bg-gray-800 hover:bg-gray-700 text-white px-6 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
                </button>
                </form>
            </div>

            <div className="flex-1 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-10">
                    {results.map((result, idx) => (
                        <SearchItem key={idx} result={result} type={type} onSave={() => handleSave(result)} />
                    ))}
                    {!loading && results.length === 0 && !error && (
                        <div className="col-span-full text-center py-10 opacity-50">
                            <p className="text-sm">Enter a mood or sound description to find assets.</p>
                        </div>
                    )}
                     {error && (
                        <div className="col-span-full bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-center">
                            {error}
                        </div>
                    )}
                </div>
            </div>
        </>
      ) : activeTab === 'generate' ? (
         <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto w-full">
             <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 w-full shadow-xl">
                 <div className="flex items-center gap-3 mb-6">
                     <div className="p-2 bg-purple-500/10 rounded-lg">
                         <Wand2 className="w-6 h-6 text-purple-500" />
                     </div>
                     <div>
                         <h2 className="text-2xl font-bold">Generative Audio (Experimental)</h2>
                         <p className="text-sm text-gray-400">Create unique sound effects and short musical stings with AI.</p>
                     </div>
                 </div>

                 <textarea
                     value={genPrompt}
                     onChange={(e) => setGenPrompt(e.target.value)}
                     placeholder="Describe the sound (e.g., 'Footsteps on gravel', 'Sci-fi spaceship engine humming', '8-bit coin collect sound')"
                     className="w-full h-32 bg-gray-950 border border-gray-700 rounded-xl p-4 text-gray-100 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none placeholder-gray-600 mb-6"
                 />
                 
                 <button
                     onClick={handleGenerate}
                     disabled={isGenerating || !genPrompt.trim()}
                     className="w-full bg-purple-600 hover:bg-purple-500 text-white py-4 rounded-xl font-medium flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
                 >
                     {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <PlayCircle className="w-5 h-5" />}
                     Generate Sound
                 </button>
                 
                 <div className="mt-4 p-4 bg-gray-950/50 rounded-lg border border-gray-800 flex gap-3">
                     <AlertCircle className="w-4 h-4 text-gray-500 shrink-0 mt-0.5" />
                     <p className="text-xs text-gray-500">
                         This uses the Gemini Native Audio model. It works best for Sound Effects (SFX) and short abstract sounds. It is not a full song generator.
                     </p>
                 </div>
             </div>
         </div>
      ) : (
          <div className="flex-1 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-10">
                  {savedAssets.length === 0 ? (
                      <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-500">
                          <Bookmark className="w-12 h-12 mb-4 opacity-20" />
                          <p>Your audio library is empty.</p>
                      </div>
                  ) : (
                      savedAssets.map((asset) => (
                        <div key={asset.id} className="bg-gray-800 border border-gray-700 rounded-xl p-5 flex flex-col justify-between">
                             <div>
                                <div className="flex items-start justify-between mb-3">
                                    <div className="bg-gray-900 p-2 rounded-full">
                                        <Music className="w-4 h-4 text-orange-400" />
                                    </div>
                                    <button 
                                        onClick={() => handleDelete(asset.id)}
                                        className="text-gray-500 hover:text-red-500 transition-colors p-1"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                                <h3 className="font-semibold text-gray-200 mb-2 line-clamp-2 leading-snug">{asset.prompt}</h3>
                                <p className="text-xs text-gray-500 mb-4">Added: {new Date(asset.createdAt).toLocaleDateString()}</p>
                            </div>
                            
                            {/* Check if it's a data URI (Generated) or URL (Search) */}
                            {asset.data.startsWith('data:audio') ? (
                                <audio controls src={asset.data} className="w-full h-8" />
                            ) : (
                                <a 
                                    href={asset.data} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-center gap-2 w-full bg-orange-600 hover:bg-orange-500 text-white font-medium py-2.5 rounded-lg transition-colors text-sm"
                                >
                                    <ExternalLink className="w-4 h-4" />
                                    Open Resource
                                </a>
                            )}
                        </div>
                      ))
                  )}
              </div>
          </div>
      )}
    </div>
  );
};

// Sub-component for Search Results to handle Player vs Link logic
const SearchItem: React.FC<{ result: SearchResult, type: string, onSave: () => void }> = ({ result, type, onSave }) => {
    const [isPlayable, setIsPlayable] = useState(true);

    // Simple check: if it doesn't look like a file, assume it's a page first, but we let <audio> try once.
    // However, trying to load a webpage in <audio> causes an error, which we catch.
    
    return (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-600 transition-colors flex flex-col justify-between h-full group">
            <div>
                <div className="flex items-start justify-between mb-3">
                    <div className="bg-gray-800 p-2 rounded-full">
                        {type === 'audio' ? <Music className="w-4 h-4 text-orange-400" /> : <Mic2 className="w-4 h-4 text-blue-400" />}
                    </div>
                    <button 
                        onClick={onSave}
                        className="text-gray-500 hover:text-red-500 transition-colors p-1"
                        title="Save to Library"
                    >
                        <Heart className="w-5 h-5" />
                    </button>
                </div>
                <h3 className="font-semibold text-gray-200 mb-2 line-clamp-2 leading-snug">{result.title}</h3>
                <p className="text-xs text-gray-500 truncate mb-4">{result.url}</p>
            </div>
            
            {isPlayable ? (
                <div className="w-full bg-gray-800 rounded-lg p-1">
                    <audio 
                        controls 
                        src={result.url} 
                        className="w-full h-8"
                        onError={() => setIsPlayable(false)} // Fallback if not a direct file
                        preload="metadata"
                    />
                </div>
            ) : (
                <a 
                    href={result.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full bg-gray-800 hover:bg-gray-700 text-gray-300 font-medium py-2.5 rounded-lg transition-colors text-sm"
                >
                    <ExternalLink className="w-4 h-4" />
                    Open Website
                </a>
            )}
        </div>
    );
}