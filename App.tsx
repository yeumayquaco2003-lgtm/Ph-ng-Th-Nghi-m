
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { AITeacher } from './components/AITeacher';
import { LabEquipment } from './components/LabEquipment';
import { MicroscopeView } from './components/MicroscopeView';
import { Container, Chemical } from './types';
import { ChemistryCore } from './services/chemistryEngine';
import { geminiService } from './services/geminiService';
import { RotateCcw, Microscope, Thermometer, ShieldAlert, BookOpen, PartyPopper, ChevronUp, ChevronDown, Calculator, Beaker, Zap, Layers, Info, X, AlertTriangle, Save, Download, ZoomIn, Undo2, Redo2 } from 'lucide-react';

const INITIAL_CONTAINERS: Container[] = [
  { id: 'beaker-1', name: 'Cốc A', type: 'BEAKER', capacity: 250, contents: [], temperature: 25, position: { x: -300, y: 0 }, visualState: { color: '#ffffff11', hasGas: false } },
  { id: 'flask-1', name: 'Bình B', type: 'ERLENMEYER', capacity: 500, contents: [], temperature: 25, position: { x: 0, y: 0 }, visualState: { color: '#ffffff11', hasGas: false } },
  { id: 'tube-1', name: 'Ống C', type: 'TEST_TUBE', capacity: 50, contents: [], temperature: 25, position: { x: 300, y: 0 }, visualState: { color: '#ffffff11', hasGas: false } }
];

const App: React.FC = () => {
  const [containers, setContainers] = useState<Container[]>(INITIAL_CONTAINERS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_CONTAINERS[0].id);
  const [aiMessage, setAiMessage] = useState<string>("Chào em! Thầy Quốc Anh đã sẵn sàng. Hãy chọn một thí nghiệm từ thư viện hoặc tự tay pha chế nhé!");
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [showLog, setShowLog] = useState(false);
  const [lastReaction, setLastReaction] = useState<any | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [dismissedDangers, setDismissedDangers] = useState<boolean>(false);
  const [showHazardDetail, setShowHazardDetail] = useState(false);
  const [showMicroscope, setShowMicroscope] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [past, setPast] = useState<Container[][]>([]);
  const [future, setFuture] = useState<Container[][]>([]);

  const selectedContainer = containers.find(c => c.id === selectedId) || containers[0];

  const pushToHistory = useCallback((newContainers: Container[]) => {
    setPast(prev => [...prev.slice(-19), containers]);
    setFuture([]);
    setContainers(newContainers);
  }, [containers]);

  const undo = useCallback(() => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    const newPast = past.slice(0, past.length - 1);
    setFuture(prev => [containers, ...prev]);
    setPast(newPast);
    setContainers(previous);
  }, [past, containers]);

  const redo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    const newFuture = future.slice(1);
    setPast(prev => [...prev, containers]);
    setFuture(newFuture);
    setContainers(next);
  }, [future, containers]);

  const dangerousChemicals = useMemo(() => {
    const list: string[] = [];
    containers.forEach(c => {
      c.contents.forEach(content => {
        if (content.chemical.hazardLevel === 'DANGER' && !list.includes(content.chemical.name)) {
          list.push(content.chemical.name);
        }
      });
    });
    return list;
  }, [containers]);

  // Load state on mount
  useEffect(() => {
    const saved = localStorage.getItem('vlab_state_pro');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.containers) setContainers(parsed.containers);
        if (parsed.log) setLog(parsed.log);
        setAiMessage("Mừng em quay lại! Thầy đã khôi phục trạng thái phòng thí nghiệm gần nhất của em.");
      } catch (e) {
        console.error("Failed to load state", e);
      }
    }
  }, []);

  // Auto-save logic every 2 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      const state = { containers, log };
      localStorage.setItem('vlab_state_pro', JSON.stringify(state));
      const timestamp = new Date().toLocaleTimeString();
      setLog(l => [`[${timestamp}] HỆ THỐNG TỰ ĐỘNG LƯU`, ...l.slice(0, 20)]);
    }, 120000);

    return () => clearInterval(interval);
  }, [containers, log]);

  const handleReset = useCallback(() => {
    if(confirm("Bạn có muốn dọn dẹp toàn bộ phòng thí nghiệm và bắt đầu lại từ đầu không?")) {
      setIsResetting(true);
      
      // Stop any ongoing speech
      geminiService.stopSpeech();
      
      setTimeout(() => {
        const newContainers = containers.map(c => {
          const initialTemplate = INITIAL_CONTAINERS.find(i => i.type === c.type) || INITIAL_CONTAINERS[0];
          return { 
            ...initialTemplate, 
            id: c.id, 
            name: c.name, 
            position: c.position 
          };
        });
        
        pushToHistory(newContainers);
        
        setAiMessage("Chào em! Thầy Quốc Anh đã sẵn sàng. Hãy chọn một thí nghiệm từ thư viện hoặc tự tay pha chế nhé!");
        setLog([]);
        setLastReaction(null);
        setShowLog(false);
        setShowSuccessModal(false);
        setDismissedDangers(false);
        setShowHazardDetail(false);
        setShowMicroscope(false);
        localStorage.removeItem('vlab_state_pro');
        
        setIsResetting(false);
      }, 800);
    }
  }, [containers, pushToHistory]);

  const saveStateManually = () => {
    const timestamp = new Date().toLocaleTimeString();
    setLog(l => [`[${timestamp}] LƯU TRẠNG THÁI THỦ CÔNG`, ...l.slice(0, 20)]);
    alert("Đã lưu trạng thái phòng thí nghiệm vào trình duyệt!");
  };

  const updateTemperature = (temp: number) => {
    const isBoiling = temp >= 100 && selectedContainer.contents.length > 0;
    pushToHistory(containers.map(c => c.id === selectedId ? { 
      ...c, 
      temperature: temp,
      visualState: { ...c.visualState, isBoiling }
    } : c));
  };

  const updatePosition = useCallback((id: string, x: number, y: number) => {
    setContainers(prev => prev.map(c => c.id === id ? { ...c, position: { x, y } } : c));
  }, []);

  const cleanContainer = useCallback((id: string) => {
    const newContainers = containers.map(c => {
      if (c.id !== id) return c;
      const initial = INITIAL_CONTAINERS.find(i => i.type === c.type)!;
      return { ...initial, id: c.id, name: c.name, position: c.position };
    });
    pushToHistory(newContainers);
    if (id === selectedId) {
      setShowSuccessModal(false);
      setLastReaction(null);
    }
  }, [containers, selectedId, pushToHistory]);

  const cleanAllContainers = useCallback(() => {
    const newContainers = containers.map(c => {
      const initialTemplate = INITIAL_CONTAINERS.find(i => i.type === c.type) || INITIAL_CONTAINERS[0];
      return { 
        ...initialTemplate, 
        id: c.id, 
        name: c.name, 
        position: c.position 
      };
    });
    pushToHistory(newContainers);
    setAiMessage("Thầy đã dọn dẹp sạch sẽ tất cả các bình thí nghiệm cho em rồi nhé!");
  }, [containers, pushToHistory]);

  const formatChemicalEquation = (eq: string) => {
    if (!eq || eq === 'Hỗn hợp chất.') return <span className="text-slate-500 italic">Hỗn hợp vật lý.</span>;
    
    return (
      <div className="flex flex-wrap items-center gap-x-1 font-mono tracking-tight text-white leading-relaxed">
        {eq.split(/\s+/).map((word, i) => {
          if (word === '+' || word === '→' || word === '↑' || word === '↓' || word === '->' || word === '<->' || word === '--H2SO4đ-->' || word === '--MnO2-->') {
            const displayChar = word === '->' || word === '--H2SO4đ-->' || word === '--MnO2-->' ? '→' : word === '<->' ? '⇌' : word;
            const isArrow = displayChar === '→' || displayChar === '⇌';
            return (
              <span key={i} className={`mx-0.5 font-black ${isArrow ? 'text-green-400 scale-125 mx-2' : word === '↑' ? 'text-blue-400' : word === '↓' ? 'text-yellow-400' : 'text-slate-400'}`}>
                {displayChar}
              </span>
            );
          }
          if (/^\(.*\)$/.test(word)) return <span key={i} className="text-[0.7em] text-slate-500 italic align-baseline ml-0.5">{word}</span>;
          const match = word.match(/^(\d*)(.*)$/);
          const coeff = match ? match[1] : '';
          const formula = match ? match[2] : '';
          return (
            <span key={i} className="inline-flex items-baseline">
              {coeff && <span className="text-indigo-300 font-bold mr-0.5 text-[1.1em]">{coeff}</span>}
              {formula.split(/(\d+|\(|\))/g).filter(Boolean).map((part, j) => {
                if (/^\d+$/.test(part)) return <sub key={j} className="text-[0.75em] leading-none opacity-90 translate-y-0.5 font-bold">{part}</sub>;
                return <span key={j}>{part}</span>;
              })}
            </span>
          );
        })}
      </div>
    );
  };

  const handleSelectExperiment = useCallback((exp: any) => {
    setAiMessage(`**Thí nghiệm: ${exp.title}**\n\n**Bài học:** ${exp.lesson}\n\n**Các bước tiến hành:**\n${exp.steps}\n\n**Hiện tượng dự kiến:**\n${exp.expected}`);
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLog(l => [`[${timestamp}] CHỌN THÍ NGHIỆM: ${exp.title}`, ...l.slice(0, 20)]);
  }, []);

  const handleAddChemical = useCallback(async (chemical: Chemical) => {
    const amountToAdd = chemical.state === 'solid' ? 5 : 20;
    const currentTotal = selectedContainer.contents.reduce((sum, item) => sum + item.amount, 0);

    if (currentTotal + amountToAdd > selectedContainer.capacity) return;
    if (chemical.hazardLevel === 'DANGER') setDismissedDangers(false);

    let reactionResult: any = null;
    const newContainers = containers.map(c => {
      if (c.id !== selectedId) return c;
      const result = ChemistryCore.simulateMix(c, chemical, amountToAdd);
      reactionResult = result;
      const newContents = [...c.contents];
      const existingIdx = newContents.findIndex(item => item.chemical.id === chemical.id);
      if (existingIdx >= 0) newContents[existingIdx].amount += amountToAdd;
      else newContents.push({ chemical, amount: amountToAdd });

      return { 
        ...c, 
        contents: newContents, 
        temperature: Math.min(500, c.temperature + result.visuals.heatDelta), 
        visualState: { ...c.visualState, ...result.visuals } 
      };
    });

    pushToHistory(newContainers);

    if (reactionResult && reactionResult.equation !== 'Hỗn hợp chất.') {
      setLastReaction(reactionResult);
      setShowSuccessModal(true);
      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setLog(l => [`[${timestamp}] PHẢN ỨNG: ${reactionResult.equation}`, ...l.slice(0, 20)]);
      setIsAiThinking(true);
      setAiMessage(""); // Clear previous message
      
      const stream = geminiService.streamExplainReaction(
        selectedContainer.contents.map(item => item.chemical.formula), 
        reactionResult.products, 
        reactionResult.explanation
      );

      (async () => {
        let fullMsg = "";
        let firstChunk = true;
        for await (const chunk of stream) {
          if (firstChunk) {
            setIsAiThinking(false);
            firstChunk = false;
          }
          fullMsg += chunk;
          setAiMessage(fullMsg);
        }
        setIsAiThinking(false); // Ensure it's off
      })();
    }
  }, [selectedId, selectedContainer, containers, pushToHistory]);

  const handleAskQuestion = useCallback(async (question: string) => {
    setIsAiThinking(true);
    setAiMessage("");
    
    const context = containers.map(c => `${c.name}: ${c.contents.map(i => i.chemical.formula).join(', ')}`).join('; ');
    const stream = geminiService.askQuestion(question, context);

    let fullMsg = "";
    let firstChunk = true;
    for await (const chunk of stream) {
      if (firstChunk) {
        setIsAiThinking(false);
        firstChunk = false;
      }
      fullMsg += chunk;
      setAiMessage(fullMsg);
    }
    setIsAiThinking(false);
  }, [containers]);

  return (
    <div className="flex h-screen w-full bg-slate-950 text-slate-100 overflow-hidden relative">
      <Sidebar onAddChemical={handleAddChemical} />

      {isResetting && (
        <div className="fixed inset-0 z-[200] bg-slate-950 flex flex-col items-center justify-center gap-6 animate-in fade-in duration-300">
          <div className="w-24 h-24 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
          <div className="flex flex-col items-center gap-2">
            <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Đang dọn dẹp phòng thí nghiệm</h2>
            <p className="text-slate-500 text-sm font-bold uppercase tracking-widest animate-pulse">Vui lòng chờ trong giây lát...</p>
          </div>
        </div>
      )}

      <main className="flex-1 flex flex-col relative bg-[radial-gradient(circle_at_center,_#1e293b_0%,_#0f172a_100%)]">
        {showSuccessModal && <div className="absolute inset-0 pointer-events-none z-10 success-gradient animate-pulse" />}

        {/* Hazard Banner */}
        {dangerousChemicals.length > 0 && !dismissedDangers && (
          <div className="absolute top-0 left-0 right-0 z-[60] bg-red-600/95 backdrop-blur-xl border-b border-red-500/50 px-6 py-3 flex items-center justify-between animate-in slide-in-from-top duration-500 shadow-2xl">
            <div className="flex items-center gap-4">
              <ShieldAlert className="text-white w-6 h-6 animate-pulse" />
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-black tracking-widest text-red-200">Cảnh báo Nguy hiểm (DANGER)</span>
                <span className="text-sm font-bold text-white">Phát hiện: {dangerousChemicals.join(', ')}</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={() => setShowHazardDetail(true)} className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-black uppercase transition-all">
                <Info size={14} /> Xem chi tiết rủi ro
              </button>
              <button onClick={() => setDismissedDangers(true)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
          </div>
        )}

        {/* Microscope Detail Modal */}
        {showMicroscope && (
          <MicroscopeView 
            container={selectedContainer} 
            onClose={() => setShowMicroscope(false)} 
          />
        )}

        {/* Hazard Detail Modal */}
        {showHazardDetail && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="w-full max-w-lg bg-slate-900 border border-red-500/30 rounded-[2.5rem] p-10 shadow-2xl relative">
               <button onClick={() => setShowHazardDetail(false)} className="absolute top-6 right-6 p-2 hover:bg-slate-800 rounded-full transition-colors"><X size={24} /></button>
               <div className="flex flex-col items-center gap-6 text-center">
                  <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center border-2 border-red-500/40">
                    <AlertTriangle className="text-red-500 w-10 h-10" />
                  </div>
                  <h2 className="text-3xl font-black text-white uppercase tracking-tight">Rủi ro Hóa chất</h2>
                  <div className="space-y-4 text-slate-300 text-sm leading-relaxed">
                    <p>Các hóa chất em vừa thêm (<span className="text-red-400 font-bold">{dangerousChemicals.join(', ')}</span>) thuộc nhóm nguy hiểm cấp độ 3.</p>
                    <ul className="text-left list-disc list-inside space-y-2 bg-slate-800/50 p-6 rounded-2xl border border-white/5">
                      <li><strong className="text-white">Khí Clo:</strong> Cực kỳ độc hại nếu hít phải, gây kích ứng mắt và phổi.</li>
                      <li><strong className="text-white">Kim loại kiềm:</strong> Phản ứng bùng nổ khi gặp nước.</li>
                      <li><strong className="text-white">Axit đậm đặc:</strong> Gây bỏng hóa chất nặng khi tiếp xúc da.</li>
                    </ul>
                    <p className="text-xs text-slate-500 italic mt-4">Luôn đeo kính bảo hộ và găng tay trong phòng thí nghiệm thật!</p>
                  </div>
                  <button onClick={() => setShowHazardDetail(false)} className="w-full py-4 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-red-900/40 transition-all active:scale-95">Đã hiểu rủi ro</button>
               </div>
            </div>
          </div>
        )}

        <header className={`p-6 flex justify-between items-center border-b border-slate-800 bg-slate-900/60 backdrop-blur-xl z-40 shadow-2xl transition-all ${dangerousChemicals.length > 0 && !dismissedDangers ? 'mt-14' : ''}`}>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600/20 rounded-2xl border border-blue-500/30 transition-all hover:scale-105"><Microscope className="text-blue-400 w-8 h-8" /></div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">Hóa học <span className="text-blue-500">Quốc Anh</span></h1>
              <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-widest"><BookOpen size={10} className="text-indigo-400" /> KHTN Cánh Diều Pro</div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 bg-slate-800/60 p-1.5 rounded-2xl border border-slate-700 mr-2">
              <button 
                onClick={undo}
                disabled={past.length === 0}
                className="p-2 hover:bg-slate-700 rounded-xl disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                title="Hoàn tác (Undo)"
              >
                <Undo2 size={18} className="text-slate-300" />
              </button>
              <button 
                onClick={redo}
                disabled={future.length === 0}
                className="p-2 hover:bg-slate-700 rounded-xl disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                title="Làm lại (Redo)"
              >
                <Redo2 size={18} className="text-slate-300" />
              </button>
            </div>

            <div className="flex items-center gap-4 bg-slate-800/60 px-6 py-3 rounded-2xl border border-slate-700 shadow-inner">
               <Thermometer size={18} className={selectedContainer.temperature > 80 ? 'text-orange-500 animate-pulse' : 'text-blue-400'} />
               <input type="range" min="0" max="500" value={selectedContainer.temperature} onChange={(e) => updateTemperature(Number(e.target.value))} className="w-32 accent-blue-500 cursor-pointer h-1.5" />
            </div>
            
            <button onClick={saveStateManually} title="Lưu phòng thí nghiệm" className="p-3.5 bg-blue-900/40 hover:bg-blue-800/60 rounded-2xl border border-blue-700/50 transition-all active:scale-95">
              <Save size={20} className="text-blue-400" />
            </button>

            <button onClick={cleanAllContainers} title="Làm sạch tất cả bình" className="p-3.5 bg-emerald-900/40 hover:bg-emerald-800/60 rounded-2xl border border-emerald-700/50 transition-all active:scale-95">
              <Beaker size={20} className="text-emerald-400" />
            </button>

            <button onClick={handleReset} title="Làm mới hoàn toàn" className="p-3.5 bg-slate-800/80 hover:bg-red-900/40 rounded-2xl border border-slate-700 transition-all hover:rotate-12 active:rotate-180">
              <RotateCcw size={20} className={isResetting ? 'animate-spin' : ''} />
            </button>
          </div>
        </header>

        <div className="flex-1 relative overflow-hidden">
          {/* Floating Controls */}
          <div className="absolute bottom-8 right-8 z-50 flex flex-col gap-4">
            <button 
              onClick={() => setShowMicroscope(true)}
              className="w-16 h-16 bg-blue-600 hover:bg-blue-500 rounded-2xl shadow-2xl flex items-center justify-center text-white transition-all hover:scale-110 active:scale-95 group relative"
              title="Chế độ Hiển vi"
            >
              <ZoomIn size={28} />
              <div className="absolute right-full mr-4 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-[10px] font-black uppercase tracking-widest whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                Xem Hiển vi
              </div>
            </button>
            
            <button 
              onClick={() => setShowLog(!showLog)}
              className={`w-16 h-16 rounded-2xl shadow-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95 group relative ${showLog ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
            >
              <Layers size={28} />
              <div className="absolute right-full mr-4 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-[10px] font-black uppercase tracking-widest whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                Nhật ký Thí nghiệm
              </div>
            </button>
          </div>

          <div className="absolute inset-0 z-20 pointer-events-none">
              {containers.map(c => (
                <div key={c.id} className="pointer-events-auto">
                  <LabEquipment container={c} isSelected={selectedId === c.id} onClick={() => setSelectedId(c.id)} onClean={() => cleanContainer(c.id)} onMove={(x, y) => updatePosition(c.id, x, y)} />
                </div>
              ))}
          </div>

          {showSuccessModal && lastReaction && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 animate-in fade-in zoom-in duration-500">
              <div className="glass px-12 py-10 rounded-[3.5rem] border-green-500/30 flex flex-col items-center gap-4 shadow-[0_0_100px_rgba(34,197,94,0.3)] min-w-[440px]">
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center border-2 border-green-500/40 animate-bounce">
                  <PartyPopper className="text-green-400 w-10 h-10" />
                </div>
                <div className="text-center">
                  <h2 className="text-3xl font-black text-white uppercase tracking-tight">Phản ứng Thành công!</h2>
                  <p className="text-slate-400 text-sm mt-1 font-medium italic">Kết quả đã được cập nhật vào Nhật ký Khoa học.</p>
                </div>
                <div className="flex gap-4 mt-6">
                  <button onClick={() => { setShowLog(true); setShowSuccessModal(false); }} className="px-8 py-4 bg-green-600 hover:bg-green-500 text-white rounded-full text-[11px] font-black uppercase tracking-widest shadow-xl shadow-green-900/40 transition-all active:scale-95">Mở Sổ tay Định lượng</button>
                  <button onClick={() => setShowSuccessModal(false)} className="px-8 py-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full text-[11px] font-black uppercase transition-all active:scale-95">Tiếp tục</button>
                </div>
              </div>
            </div>
          )}

          <div className={`absolute bottom-8 left-8 w-[34rem] glass transition-all duration-700 z-40 flex flex-col rounded-[3rem] overflow-hidden ${showLog ? 'h-[34rem] opacity-100 shadow-[0_32px_100px_rgba(0,0,0,0.6)]' : 'h-16 opacity-70 translate-y-4'}`}>
            <button onClick={() => setShowLog(!showLog)} className="flex items-center justify-between p-6 bg-slate-900/60 border-b border-white/5 cursor-pointer group">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-blue-600/20 rounded-xl group-hover:bg-blue-600/30 transition-colors"><Calculator size={20} className="text-blue-400" /></div>
                <span className="text-[15px] font-black uppercase tracking-[0.25em] text-blue-400">Nhật ký Thí nghiệm Lab</span>
              </div>
              {showLog ? <ChevronDown size={24} className="text-slate-500" /> : <ChevronUp size={24} className="text-slate-500" />}
            </button>
            
            {showLog && (
              <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar bg-slate-950/40">
                {lastReaction && (
                   <div className="p-6 bg-green-900/10 rounded-[2rem] border border-green-500/20 shadow-inner group">
                      <div className="flex items-center gap-3 mb-5">
                        <div className="p-2 bg-green-500/20 rounded-xl group-hover:scale-110 transition-transform"><Layers size={18} className="text-green-400" /></div>
                        <h4 className="text-[12px] font-black uppercase tracking-widest text-green-400">Phương trình hóa học</h4>
                      </div>
                      <div className="p-5 bg-black/40 rounded-3xl border border-white/5 shadow-inner overflow-x-auto custom-scrollbar">
                        {formatChemicalEquation(lastReaction.equation)}
                      </div>
                   </div>
                )}

                {lastReaction && lastReaction.explanation && (
                  <div className="p-6 bg-blue-900/10 rounded-[2rem] border border-blue-500/20 shadow-inner">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="p-2 bg-blue-500/20 rounded-xl"><Zap size={18} className="text-blue-400" /></div>
                      <h4 className="text-[12px] font-black uppercase tracking-widest text-blue-400">Hiện tượng & Cơ chế</h4>
                    </div>
                    <div className="relative pl-6 py-1 border-l-2 border-blue-500/40">
                      <p className="text-[14px] text-slate-200 leading-relaxed font-medium italic opacity-90">{lastReaction.explanation}</p>
                    </div>
                  </div>
                )}

                {lastReaction && lastReaction.stoichiometry && (
                  <div className="p-7 bg-slate-900/60 rounded-[2.5rem] border border-white/5 shadow-2xl">
                    <h4 className="text-[12px] font-black uppercase text-slate-400 mb-8 flex items-center gap-3">
                       <div className="p-2 bg-slate-800 rounded-xl"><Calculator size={16} /></div> Phân tích Số liệu Định lượng
                    </h4>
                    <div className="grid grid-cols-2 gap-5">
                       {lastReaction.stoichiometry.reactantDetails.map((r: any, idx: number) => (
                         <div key={idx} className={`p-5 rounded-[1.8rem] border transition-all ${r.isLimiting ? 'bg-red-950/20 border-red-500/40 shadow-lg shadow-red-900/10' : 'bg-slate-800/60 border-slate-700/60'}`}>
                            <div className="font-bold text-white mb-4 flex items-center justify-between">
                              <span className="text-sm">{r.formula}</span>
                              {r.isLimiting && <span className="text-[9px] bg-red-600 text-white px-2 py-0.5 rounded-lg font-black uppercase tracking-tighter">HẾT</span>}
                            </div>
                            <div className="text-[11px] font-mono text-slate-400 space-y-2">
                              <div className="flex justify-between items-center border-b border-white/5 pb-1"><span>n =</span> <span className="text-blue-300 font-bold">{r.moles.toFixed(4)} mol</span></div>
                              <div className="flex justify-between items-center"><span>m =</span> <span className="text-blue-300 font-bold">{r.mass.toFixed(2)} g</span></div>
                            </div>
                         </div>
                       ))}
                    </div>
                  </div>
                )}
                
                <div className="pt-6 border-t border-white/5">
                  <h4 className="text-[11px] font-black uppercase text-slate-500 mb-5 tracking-[0.2em] px-2">Lịch sử Thực nghiệm</h4>
                  <div className="space-y-3">
                    {log.map((entry, i) => (
                      <div key={i} className="p-4 bg-slate-900/30 border border-white/5 rounded-2xl text-[12px] text-slate-400 transition-all hover:bg-slate-800/50 hover:translate-x-1 cursor-default">
                        <span className="text-blue-600 font-black mr-2 opacity-60">#</span> {entry}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <AITeacher 
        message={aiMessage} 
        isThinking={isAiThinking} 
        onGetHint={async () => {
          setIsAiThinking(true);
          setAiMessage("");
          const stream = geminiService.streamHint(selectedContainer.contents.map(i => i.chemical.name).join(', '));
          let fullMsg = "";
          let firstChunk = true;
          for await (const chunk of stream) {
            if (firstChunk) {
              setIsAiThinking(false);
              firstChunk = false;
            }
            fullMsg += chunk;
            setAiMessage(fullMsg);
          }
          setIsAiThinking(false);
        }} 
        onSelectExperiment={handleSelectExperiment} 
        onAskQuestion={handleAskQuestion}
        currentContents={selectedContainer.contents} 
        history={log} 
      />
    </div>
  );
};

export default App;
