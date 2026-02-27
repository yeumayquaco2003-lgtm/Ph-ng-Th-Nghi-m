
import React, { useState } from 'react';
import { CHEMICALS } from '../constants';
import { Chemical, ChemicalType } from '../types';
import { FlaskConical, Droplet, Atom, TestTubes, Search, AlertTriangle, Info } from 'lucide-react';

interface SidebarProps {
  onAddChemical: (chemical: Chemical) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onAddChemical }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<ChemicalType | 'ALL'>('ALL');
  const [showOnlyHazardous, setShowOnlyHazardous] = useState(false);

  const filteredChemicals = CHEMICALS.filter(chem => {
    const matchesSearch = 
      chem.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      chem.formula.toLowerCase().includes(searchTerm.toLowerCase()) ||
      chem.latinName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'ALL' || chem.type === activeTab;
    const matchesHazard = !showOnlyHazardous || chem.hazardLevel === 'DANGER' || chem.hazardLevel === 'CAUTION';
    return matchesSearch && matchesTab && matchesHazard;
  });

  const getIcon = (chem: Chemical) => {
    const color = chem.hazardLevel === 'DANGER' ? 'text-red-500' : chem.hazardLevel === 'CAUTION' ? 'text-yellow-500' : 'text-blue-400';
    switch(chem.type) {
      case 'ACID': return <FlaskConical size={18} className={color} />;
      case 'METAL': return <Atom size={18} className={color} />;
      case 'NON_METAL': return <Atom size={18} className="text-emerald-500" />;
      case 'INDICATOR': return <TestTubes size={18} className="text-purple-400" />;
      default: return <Droplet size={18} className={color} />;
    }
  };

  return (
    <div className="w-80 h-full glass p-4 overflow-hidden border-r border-slate-800 flex flex-col gap-4">
      <div className="px-2 flex flex-col gap-1">
        <h2 className="text-xl font-bold text-blue-400 flex items-center gap-2">
          <Atom className="animate-spin-slow w-6 h-6" /> Kho Hóa Chất
        </h2>
        <p className="text-[10px] text-slate-500 font-medium italic">Latinh & Kí hiệu hóa học</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
        <input 
          type="text" 
          placeholder="Tìm tên, kí hiệu, latinh..."
          className="w-full bg-slate-900/50 border border-slate-700 rounded-lg py-2 pl-9 pr-3 text-sm focus:ring-2 focus:ring-blue-500/50 outline-none transition-all"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="flex gap-1 overflow-x-auto pb-2 no-scrollbar">
        {['ALL', 'ACID', 'BASE', 'SALT', 'METAL', 'NON_METAL'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
              activeTab === tab ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between px-1">
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Lọc mức độ nguy hiểm</span>
        <button 
          onClick={() => setShowOnlyHazardous(!showOnlyHazardous)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${
            showOnlyHazardous 
              ? 'bg-red-500/20 border-red-500/50 text-red-400' 
              : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-600'
          }`}
        >
          <AlertTriangle size={12} className={showOnlyHazardous ? 'animate-pulse' : ''} />
          <span className="text-[9px] font-bold uppercase">Nguy hiểm</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
        {filteredChemicals.map((chem) => (
          <button
            key={chem.id}
            onClick={() => onAddChemical(chem)}
            className={`group w-full flex items-start gap-3 p-3 rounded-xl bg-slate-800/40 border transition-all text-left relative overflow-hidden ${
              chem.hazardLevel === 'DANGER' 
                ? 'hover:border-red-500/60 border-red-900/30' 
                : 'hover:border-blue-500/50 border-slate-700/50'
            }`}
          >
            {chem.hazardLevel === 'DANGER' && (
              <div className="absolute top-0 right-0 p-1">
                <AlertTriangle size={14} className="text-red-500 animate-pulse" />
              </div>
            )}
            
            <div className={`w-10 h-10 rounded-lg bg-slate-900 flex items-center justify-center shrink-0 border border-slate-700/50 group-hover:scale-105 transition-transform`}>
              {getIcon(chem)}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[11px] text-slate-100 truncate">{chem.name}</span>
                <span className="text-[11px] font-black text-blue-400 font-mono ml-2 shrink-0">{chem.formula}</span>
              </div>
              <div className="text-[9px] text-slate-400 font-serif italic truncate mt-0.5">{chem.latinName}</div>
              <div className="flex items-center gap-2 mt-1.5">
                <span className={`text-[8px] px-1.5 py-0.5 rounded uppercase font-bold ${
                  chem.hazardLevel === 'DANGER' ? 'bg-red-500/20 text-red-400' : 
                  chem.hazardLevel === 'CAUTION' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400'
                }`}>
                  {chem.hazardLevel}
                </span>
                <span className="text-[8px] text-slate-600 font-mono">{chem.type}</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
