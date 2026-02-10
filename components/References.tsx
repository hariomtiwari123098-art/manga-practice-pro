
import React, { useState, useRef } from 'react';
import { ArrowLeft, Search, Plus, Image as ImageIcon, FileText, Share2, Trash2, ExternalLink, CheckSquare, Square, Check } from 'lucide-react';
import { ReferenceItem } from '../types';

interface ReferencesProps {
  references: ReferenceItem[];
  setReferences: (refs: ReferenceItem[]) => void;
  onBack: () => void;
}

const References: React.FC<ReferencesProps> = ({ references, setReferences, onBack }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewingRef, setViewingRef] = useState<ReferenceItem | null>(null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const newRef: ReferenceItem = {
          id: Math.random().toString(36).substr(2, 9),
          type: file.type.includes('pdf') ? 'pdf' : 'image',
          url: event.target?.result as string,
          title: file.name,
          timestamp: Date.now()
        };
        setReferences([...references, newRef]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePinterestSearch = () => {
    if (!searchQuery) return;
    const pinterestUrl = `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(searchQuery)}`;
    window.open(pinterestUrl, '_blank');
    
    const newRef: ReferenceItem = {
      id: Math.random().toString(36).substr(2, 9),
      type: 'pinterest',
      url: pinterestUrl,
      title: `Pinterest: ${searchQuery}`,
      timestamp: Date.now()
    };
    setReferences([...references, newRef]);
    setSearchQuery('');
  };

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const deleteSelected = () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Delete ${selectedIds.length} items?`)) {
      setReferences(references.filter(r => !selectedIds.includes(r.id)));
      setSelectedIds([]);
      setSelectionMode(false);
    }
  };

  const handleItemClick = (ref: ReferenceItem) => {
    if (selectionMode) {
      toggleSelection(ref.id);
    } else {
      setViewingRef(ref);
    }
  };

  if (viewingRef) {
    return (
      <div className="fixed inset-0 z-[250] bg-black flex flex-col">
        <div className="p-6 flex justify-between items-center text-white bg-gradient-to-b from-black/80 to-transparent">
           <button onClick={() => setViewingRef(null)} className="p-2 bg-white/10 rounded-xl"><ArrowLeft size={24} /></button>
           <h2 className="font-bold text-sm truncate max-w-[200px]">{viewingRef.title}</h2>
           <button onClick={() => { setReferences(references.filter(r => r.id !== viewingRef.id)); setViewingRef(null); }} className="p-2 bg-red-500/20 text-red-500 rounded-xl"><Trash2 size={20} /></button>
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
           {viewingRef.type === 'image' && <img src={viewingRef.url} className="max-w-full max-h-full object-contain rounded-lg" />}
           {viewingRef.type === 'pdf' && (
             <div className="bg-white p-12 rounded-3xl text-center space-y-4">
               <FileText size={64} className="mx-auto text-red-500" />
               <p className="font-black text-gray-800">PDF Document</p>
               <button onClick={() => window.open(viewingRef.url)} className="bg-red-500 text-white px-6 py-2 rounded-xl font-bold">Open Viewer</button>
             </div>
           )}
           {viewingRef.type === 'pinterest' && (
             <div className="bg-[#E60023] p-12 rounded-3xl text-center space-y-4 text-white">
               <Share2 size={64} className="mx-auto" />
               <p className="font-black">Pinterest Link</p>
               <button onClick={() => window.open(viewingRef.url)} className="bg-white text-[#E60023] px-6 py-2 rounded-xl font-bold">Open Pinterest</button>
             </div>
           )}
        </div>
        <div className="p-8 text-center">
           <p className="text-white/40 text-xs font-bold uppercase tracking-widest">Active Drawing Session in Overlay</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#131f24] p-6 pb-32 flex flex-col max-w-md mx-auto animate-in slide-in-from-right duration-300">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 -ml-2 text-gray-400 dark:text-gray-500 active:scale-90 transition-transform">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-black text-gray-800 dark:text-gray-100">Reference Library</h1>
        </div>
        
        {references.length > 0 && (
          <button 
            onClick={() => { setSelectionMode(!selectionMode); setSelectedIds([]); }}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${selectionMode ? 'bg-[var(--primary-color)] text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}
          >
            {selectionMode ? 'Cancel' : 'Manage'}
          </button>
        )}
      </div>

      <div className="space-y-6">
        {/* Pinterest Search */}
        {!selectionMode && (
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search Pinterest references..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full p-4 pl-12 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border-2 border-transparent focus:border-[#E60023] outline-none font-bold text-gray-800 dark:text-gray-100 transition-all"
            />
            <Search size={20} className="absolute left-4 top-4.5 text-gray-400" />
            <button 
              onClick={handlePinterestSearch}
              className="absolute right-3 top-2.5 bottom-2.5 px-4 bg-[#E60023] text-white rounded-xl text-xs font-black uppercase tracking-tighter active:scale-95"
            >
              Search
            </button>
          </div>
        )}

        {/* Action Buttons */}
        {!selectionMode && (
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-4 bg-white dark:bg-[#1e1e1e] border-2 border-gray-100 dark:border-gray-800 rounded-2xl flex items-center gap-3 active:scale-[0.98] transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-500 flex items-center justify-center">
                 <Plus size={20} />
              </div>
              <span className="font-bold text-sm text-gray-700 dark:text-gray-300">Import</span>
              <input ref={fileInputRef} type="file" accept="image/*,application/pdf" className="hidden" onChange={handleImport} />
            </button>
            
            <div className="p-4 bg-white dark:bg-[#1e1e1e] border-2 border-gray-100 dark:border-gray-800 rounded-2xl flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 text-orange-500 flex items-center justify-center font-black text-xs">
                {references.length}
              </div>
              <span className="font-bold text-sm text-gray-700 dark:text-gray-300">Saved</span>
            </div>
          </div>
        )}

        {selectionMode && (
          <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/10 rounded-2xl border border-red-500/20 animate-in slide-in-from-top-4">
             <div className="text-xs font-black text-red-500 uppercase tracking-widest">{selectedIds.length} items selected</div>
             <button 
               disabled={selectedIds.length === 0}
               onClick={deleteSelected}
               className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-xl font-black text-xs uppercase disabled:opacity-30 active:scale-95 transition-all"
             >
               <Trash2 size={16} />
               Delete
             </button>
          </div>
        )}

        {/* Reference Grid */}
        <div className="grid grid-cols-2 gap-4 pt-4">
          {references.length === 0 ? (
            <div className="col-span-2 py-20 text-center space-y-4 opacity-30">
               <ImageIcon size={48} className="mx-auto" />
               <p className="font-bold text-sm">No references saved yet.</p>
            </div>
          ) : (
            references.map(ref => {
              const isSelected = selectedIds.includes(ref.id);
              return (
                <div 
                  key={ref.id}
                  onClick={() => handleItemClick(ref)}
                  className={`group relative aspect-square bg-gray-50 dark:bg-gray-800/50 rounded-2xl overflow-hidden border-4 transition-all cursor-pointer ${selectionMode ? (isSelected ? 'border-red-500 scale-95 shadow-lg' : 'border-transparent opacity-60') : 'border-transparent hover:border-[var(--primary-color)]'}`}
                >
                  {ref.type === 'image' && <img src={ref.url} className="w-full h-full object-cover" />}
                  {ref.type === 'pdf' && (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-red-50 dark:bg-red-900/10 text-red-500 gap-2 p-4">
                       <FileText size={32} />
                       <span className="text-[10px] font-bold text-center line-clamp-2">{ref.title}</span>
                    </div>
                  )}
                  {ref.type === 'pinterest' && (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-red-600 text-white gap-2 p-4">
                       <Share2 size={32} />
                       <span className="text-[10px] font-bold text-center line-clamp-2">{ref.title}</span>
                    </div>
                  )}
                  
                  {selectionMode && (
                    <div className="absolute top-2 right-2 z-10">
                      {isSelected ? (
                        <div className="bg-red-500 text-white rounded-lg p-1 shadow-md">
                          <Check size={16} strokeWidth={4} />
                        </div>
                      ) : (
                        <div className="bg-black/20 backdrop-blur rounded-lg p-1">
                          <Square size={16} className="text-white" />
                        </div>
                      )}
                    </div>
                  )}

                  {!selectionMode && (
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <ExternalLink size={20} className="text-white" />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default References;
