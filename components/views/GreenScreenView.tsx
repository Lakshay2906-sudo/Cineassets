import React, { useState, useEffect } from 'react';
import { Search, ExternalLink, Loader2, Video, Heart, Trash2, Bookmark } from 'lucide-react';
import { searchWebAssets } from '../../services/geminiService';
import { StorageService } from '../../services/storageService';
import { SearchResult, GeneratedAsset } from '../../types';

export const GreenScreenView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'search' | 'library'>('search');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [savedAssets, setSavedAssets] = useState<GeneratedAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load Saved Assets
  useEffect(() => {
    loadSavedAssets();
  }, []);

  const loadSavedAssets = async () => {
    const assets = await StorageService.getGreenScreens();
    setSavedAssets(assets);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setResults([]);

    try {
        const contextQuery = `${query} green screen video assets high quality`;
        const data = await searchWebAssets(contextQuery);
        setResults(data);
        if (data.length === 0) {
            setError("No direct assets found. Try a different keyword.");
        }
    } catch (err) {
        setError("Failed to fetch assets. Please try again.");
    } finally {
        setLoading(false);
    }
  };

  const handleSave = async (result: SearchResult) => {
      const asset: GeneratedAsset = {
          id: crypto.randomUUID(),
          type: 'video',
          data: result.url,
          prompt: result.title,
          createdAt: Date.now()
      };
      await StorageService.saveGreenScreen(asset);
      await loadSavedAssets();
      alert('Saved to library!');
  };

  const handleDelete = async (id: string) => {
      if(confirm('Remove from library?')) {
          await StorageService.deleteGreenScreen(id);
          await loadSavedAssets();
      }
  }

  return (
    <div className="space-y-6 animate-fade-in h-full flex flex-col">
      {/* Tabs */}
      <div className="flex gap-4 border-b border-gray-800 pb-2">
          <button
            onClick={() => setActiveTab('search')}
            className={`pb-2 px-4 text-sm font-medium transition-colors relative ${activeTab === 'search' ? 'text-primary-500' : 'text-gray-400 hover:text-white'}`}
          >
            Web Search
            {activeTab === 'search' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-500 rounded-t-full"></div>}
          </button>
          <button
            onClick={() => setActiveTab('library')}
            className={`pb-2 px-4 text-sm font-medium transition-colors relative ${activeTab === 'library' ? 'text-primary-500' : 'text-gray-400 hover:text-white'}`}
          >
            Saved Library ({savedAssets.length})
            {activeTab === 'library' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-500 rounded-t-full"></div>}
          </button>
      </div>

      {activeTab === 'search' ? (
        <>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shrink-0">
                <h2 className="text-2xl font-bold mb-2">Green Screen Finder</h2>
                <p className="text-gray-400 mb-6">Find professional royalty-free green screen footage on the web.</p>
                
                <form onSubmit={handleSearch} className="relative max-w-2xl">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="E.g. Explosion, Dinosaur, News Anchor..."
                    className="w-full bg-gray-950 border border-gray-700 text-gray-100 pl-12 pr-4 py-4 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all placeholder-gray-600"
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                <button 
                    type="submit"
                    disabled={loading}
                    className="absolute right-2 top-2 bottom-2 bg-primary-600 hover:bg-primary-500 text-white px-6 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Find Assets'}
                </button>
                </form>
            </div>

            <div className="flex-1 overflow-y-auto min-h-0">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-10">
                    {results.map((result, idx) => (
                        <div key={idx} className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-primary-500/50 transition-colors group flex flex-col justify-between">
                            <div>
                                <div className="flex items-start justify-between mb-4">
                                    <div className="bg-green-500/10 p-2 rounded-lg">
                                        <Video className="w-6 h-6 text-green-500" />
                                    </div>
                                    <button 
                                        onClick={() => handleSave(result)}
                                        className="text-gray-500 hover:text-red-500 transition-colors p-1"
                                        title="Save to Library"
                                    >
                                        <Heart className="w-5 h-5" />
                                    </button>
                                </div>
                                <h3 className="font-semibold text-lg text-gray-200 mb-2 line-clamp-2">{result.title}</h3>
                                <p className="text-sm text-gray-500 truncate mb-4">{result.url}</p>
                            </div>
                            <a 
                                href={result.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="block w-full text-center bg-gray-800 hover:bg-gray-700 text-gray-300 font-medium py-2 rounded-lg transition-colors"
                            >
                                Visit Source
                            </a>
                        </div>
                    ))}
                    {!loading && results.length === 0 && !error && (
                        <div className="col-span-full text-center py-20 border-2 border-dashed border-gray-800 rounded-2xl">
                            <Video className="w-12 h-12 text-gray-700 mx-auto mb-4" />
                            <p className="text-gray-500">Search for any object or effect to find green screen overlays.</p>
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
      ) : (
          <div className="flex-1 overflow-y-auto">
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-10">
                  {savedAssets.length === 0 ? (
                      <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-500">
                          <Bookmark className="w-12 h-12 mb-4 opacity-20" />
                          <p>Your library is empty. Search and save assets to see them here.</p>
                      </div>
                  ) : (
                      savedAssets.map((asset) => (
                        <div key={asset.id} className="bg-gray-800 border border-gray-700 rounded-xl p-5 flex flex-col justify-between">
                            <div>
                                <div className="flex items-start justify-between mb-4">
                                    <div className="bg-green-500/10 p-2 rounded-lg">
                                        <Video className="w-6 h-6 text-green-500" />
                                    </div>
                                    <button 
                                        onClick={() => handleDelete(asset.id)}
                                        className="text-gray-500 hover:text-red-500 transition-colors p-1"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                                <h3 className="font-semibold text-lg text-gray-200 mb-2 line-clamp-2">{asset.prompt}</h3>
                                <p className="text-xs text-gray-500 mb-4">Added: {new Date(asset.createdAt).toLocaleDateString()}</p>
                            </div>
                            <div className="flex gap-2">
                                <a 
                                    href={asset.data} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex-1 text-center bg-primary-600 hover:bg-primary-500 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                                >
                                    <ExternalLink className="w-4 h-4" /> Open
                                </a>
                            </div>
                        </div>
                      ))
                  )}
               </div>
          </div>
      )}
    </div>
  );
};