
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { GraduationCap, X, BookOpen, Library, Zap, Volume2, Square, ChevronRight, Image as ImageIcon, Loader2, Maximize2, Mic, MicOff, Search, ChevronLeft, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { motion, AnimatePresence } from 'framer-motion';

interface AITeacherProps {
  message: string;
  isThinking: boolean;
  onGetHint: () => void;
  onSelectExperiment: (exp: any) => void;
  onAskQuestion: (question: string) => void;
  currentContents: any[];
  history: string[];
}

const EXPERIMENTS_SGK = [
  // --- KHTN 8 ---
  { id: '8-8-1', category: 'KHTN 8', title: 'Axit tác dụng với Kim loại', lesson: 'Bài 8: Acid', steps: '1. Cho 2ml dd HCl vào ống nghiệm. 2. Cho mẩu Kẽm (Zn).', expected: 'Sủi bọt khí không màu (H2), kẽm tan dần.' },
  { id: '8-9-1', category: 'KHTN 8', title: 'Bazơ làm đổi màu chỉ thị', lesson: 'Bài 9: Base', steps: '1. Cho 2ml dd NaOH vào cốc. 2. Nhỏ 1-2 giọt Phenolphthalein.', expected: 'Dung dịch không màu chuyển sang màu hồng cánh sen.' },
  { id: '8-10-1', category: 'KHTN 8', title: 'Axit Sunfuric tác dụng với Bari', lesson: 'Bài 10: Thang pH', steps: '1. Cho 2ml dd BaCl2 vào ống nghiệm. 2. Thêm vài giọt H2SO4.', expected: 'Xuất hiện kết tủa trắng đục BaSO4 không tan trong axit.' },
  { id: '8-11-1', category: 'KHTN 8', title: 'Phản ứng trao đổi trong dung dịch Muối', lesson: 'Bài 11: Muối', steps: '1. Cho 1ml dd AgNO3 vào ống nghiệm. 2. Thêm vài giọt HCl.', expected: 'Kết tủa trắng AgCl xuất hiện ngay lập tức.' },
  { id: '8-14-1', category: 'KHTN 8', title: 'Oxit bazơ tác dụng với nước', lesson: 'Bài 14: Oxit', steps: '1. Cho mẩu CaO vào cốc nước. 2. Nhỏ Phenolphthalein vào dd thu được.', expected: 'CaO tan, tỏa nhiệt mạnh, dung dịch hóa hồng do tạo thành Ca(OH)2.' },
  { id: '8-15-1', category: 'KHTN 8', title: 'Phản ứng trung hòa Axit - Bazơ', lesson: 'Bài 15: Muối', steps: '1. Cho dd NaOH có sẵn Phenolphthalein (màu hồng). 2. Nhỏ từ từ dd HCl.', expected: 'Màu hồng nhạt dần rồi mất hẳn khi phản ứng vừa đủ.' },

  // --- KHTN 9 ---
  { id: '9-14-1', category: 'KHTN 9', title: 'Natri phản ứng mãnh liệt với Nước', lesson: 'Bài 14: Dãy hoạt động hóa học', steps: '1. Cho nước cất vào cốc. 2. Thả mẩu Natri (Na) bằng hạt đậu xanh.', expected: 'Na nóng chảy, chạy nhanh trên mặt nước, sủi bọt khí H2 cực mạnh.' },
  { id: '9-17-1', category: 'KHTN 9', title: 'Sắt đẩy Đồng ra khỏi muối', lesson: 'Bài 17: Tính chất kim loại', steps: '1. Cho đinh sắt sạch vào dd CuSO4 màu xanh.', expected: 'Lớp kim loại màu đỏ (Cu) bám lên sắt, màu xanh của dung dịch nhạt dần.' },
  { id: '9-24-1', category: 'KHTN 9', title: 'Phản ứng của Axit với Carbonate', lesson: 'Bài: Muối Carbonate', steps: '1. Cho HCl vào cốc đựng bột CaCO3.', expected: 'Sủi bọt khí CO2 không màu mạnh mẽ.' },
  { id: '9-starch-1', category: 'KHTN 9', title: 'Hồ tinh bột tác dụng với Iốt', lesson: 'Bài: Tinh bột', steps: '1. Cho hồ tinh bột vào cốc. 2. Nhỏ vài giọt dung dịch Iốt (I2).', expected: 'Dung dịch chuyển sang màu xanh tím đặc trưng.' },
  { id: '9-cl2-mn', category: 'KHTN 9', title: 'Điều chế khí Clo trong PTN', lesson: 'Bài: Phi kim', steps: '1. Cho tinh thể KMnO4 vào cốc. 2. Nhỏ từ từ dd HCl đặc.', expected: 'Dung dịch mất màu, khí vàng lục (Cl2) thoát ra mạnh.' },
  { id: '9-ag-mirror', category: 'KHTN 9', title: 'Phản ứng tráng gương của Glucozơ', lesson: 'Bài: Glucozơ', steps: '1. Cho dd AgNO3 vào ống nghiệm. 2. Thêm dung dịch Glucozơ.', expected: 'Kết tủa bạc kim loại sáng bóng bám lên thành ống nghiệm.' },
  { id: '9-fe-cl2', category: 'KHTN 9', title: 'Sắt cháy trong khí Clo', lesson: 'Bài: Clo', steps: '1. Cho sợi sắt vào cốc chứa sẵn khí Clo.', expected: 'Sắt cháy sáng, tạo khói màu nâu đỏ của FeCl3.' },
  { id: '9-s-o2', category: 'KHTN 9', title: 'Lưu huỳnh cháy trong Oxi', lesson: 'Phi kim', steps: '1. Cho lưu huỳnh bột vào cốc chứa khí Oxi.', expected: 'Lưu huỳnh cháy với ngọn lửa màu xanh nhạt, sinh khí SO2 mùi hắc.' },
  { id: '9-redox-mn', category: 'KHTN 9', title: 'Phân hủy Oxi già có xúc tác', lesson: 'Chuyên đề Oxi', steps: '1. Cho dd H2O2 vào ống nghiệm. 2. Thêm một ít bột MnO2.', expected: 'Sủi bọt khí Oxi (O2) cực kỳ mãnh liệt.' },
];

export const AITeacher: React.FC<AITeacherProps> = ({ message, isThinking, onGetHint, onSelectExperiment, onAskQuestion, currentContents, history }) => {
  const [showExpList, setShowExpList] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [autoRead, setAutoRead] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [pendingPlay, setPendingPlay] = useState(false);
  const [diagramUrl, setDiagramUrl] = useState<string | null>(null);
  const [isGeneratingDiagram, setIsGeneratingDiagram] = useState(false);
  const [showZoom, setShowZoom] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [expSearch, setExpSearch] = useState('');
  const [expCategory, setExpCategory] = useState<string | 'ALL'>('ALL');
  
  const [isTurbo, setIsTurbo] = useState(true);
  
  const lastMessageRef = useRef(message);
  const preGeneratedAudioRef = useRef<AudioBuffer | null>(null);
  const secondaryAudioRef = useRef<AudioBuffer | null>(null);
  const recognitionRef = useRef<any>(null);

  const categories = useMemo(() => {
    const cats = new Set(EXPERIMENTS_SGK.map(e => e.category));
    return ['ALL', ...Array.from(cats)];
  }, []);

  const filteredExperiments = useMemo(() => {
    return EXPERIMENTS_SGK.filter(exp => {
      const matchesSearch = exp.title.toLowerCase().includes(expSearch.toLowerCase()) || 
                           exp.lesson.toLowerCase().includes(expSearch.toLowerCase());
      const matchesCat = expCategory === 'ALL' || exp.category === expCategory;
      return matchesSearch && matchesCat;
    });
  }, [expSearch, expCategory]);

  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'vi-VN';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setIsListening(false);
        onAskQuestion(transcript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, [onAskQuestion]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const cleanMessageForSpeech = (text: string) => {
    return text
      .replace(/\*\*/g, '')
      .replace(/###/g, '')
      .replace(/->/g, ' phản ứng tạo thành ')
      .replace(/<br\/>/g, '. ')
      .replace(/\n/g, '. ');
  };

  const handleToggleRead = async () => {
    if (isReading) {
      await geminiService.stopSpeech();
      setIsReading(false);
      setPendingPlay(false);
    } else {
      if (!message || isThinking) return;
      
      if (preGeneratedAudioRef.current) {
        setIsReading(true);
        geminiService.playAudioBuffer(preGeneratedAudioRef.current, () => {
          setIsReading(prev => {
            if (prev && secondaryAudioRef.current) {
              geminiService.playAudioBuffer(secondaryAudioRef.current, () => setIsReading(false));
              return true;
            }
            return false;
          });
        });
      } else if (isGenerating) {
        setPendingPlay(true);
      } else {
        setIsReading(true);
        await geminiService.generateSpeech(cleanMessageForSpeech(message), () => {
          setIsReading(false);
        });
      }
    }
  };

  const handleGenerateVisual = async () => {
    if (!message || isThinking) return;
    setIsGeneratingDiagram(true);
    setDiagramUrl(null);
    const url = await geminiService.generateDiagram(message);
    setDiagramUrl(url);
    setIsGeneratingDiagram(false);
  };

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const generate = async () => {
      if (message && !isThinking && message !== lastMessageRef.current) {
        setDiagramUrl(null); // Reset diagram on new message
        timeoutId = setTimeout(async () => {
          preGeneratedAudioRef.current = null;
          secondaryAudioRef.current = null;
          setIsGenerating(true);
          
          const cleaned = cleanMessageForSpeech(message);
          const sentences = cleaned.split(/[.!?]\s+/);
          
          if (sentences.length > 1 && cleaned.length > 200) {
            const firstPart = sentences[0] + '.';
            const firstBuffer = await geminiService.fetchAudioBuffer(firstPart);
            preGeneratedAudioRef.current = firstBuffer;
            
            if (pendingPlay || autoRead) {
              setIsReading(true);
              setPendingPlay(false);
              if (firstBuffer) {
                geminiService.playAudioBuffer(firstBuffer, () => {
                  setIsReading(prev => {
                    if (prev && secondaryAudioRef.current) {
                      geminiService.playAudioBuffer(secondaryAudioRef.current, () => setIsReading(false));
                      return true;
                    }
                    return false;
                  });
                });
              }
            }

            const restPart = sentences.slice(1).join('. ');
            const secondBuffer = await geminiService.fetchAudioBuffer(restPart);
            secondaryAudioRef.current = secondBuffer;
            setIsGenerating(false);

            if (pendingPlay && secondBuffer && !isReading) {
              setIsReading(true);
              setPendingPlay(false);
              geminiService.playAudioBuffer(secondBuffer, () => setIsReading(false));
            }
          } else {
            const buffer = await geminiService.fetchAudioBuffer(cleaned);
            preGeneratedAudioRef.current = buffer;
            setIsGenerating(false);
            
            if ((autoRead || pendingPlay) && buffer) {
              setIsReading(true);
              setPendingPlay(false);
              geminiService.playAudioBuffer(buffer, () => setIsReading(false));
            }
          }
          lastMessageRef.current = message;
        }, 500);
      }
    };

    if (isThinking) {
      geminiService.stopSpeech();
      setIsReading(false);
      setPendingPlay(false);
      preGeneratedAudioRef.current = null;
    } else {
      generate();
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [message, isThinking, autoRead, pendingPlay]);

  return (
    <motion.div 
      initial={false}
      animate={{ width: isCollapsed ? '80px' : '384px' }}
      className="h-full flex flex-col gap-4 p-6 glass border-l border-slate-800 relative shadow-2xl overflow-hidden"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-2xl border border-blue-400/40 relative overflow-hidden shrink-0">
            <GraduationCap className="text-white w-8 h-8 relative z-10" />
            {isThinking && (
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-4 border-blue-400/30 border-t-white rounded-full"
              />
            )}
          </div>
          {!isCollapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h3 className="font-black text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-300">
                Thầy Quốc Anh
              </h3>
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-blue-400/80 uppercase font-black tracking-widest flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shadow-[0_0_8px_#3b82f6]" /> 
                  AI Giảng dạy
                </span>
              </div>
            </motion.div>
          )}
        </div>
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 hover:bg-slate-800 rounded-xl text-slate-500 hover:text-white transition-all"
        >
          {isCollapsed ? <ChevronLeft size={20} /> : <X size={20} />}
        </button>
      </div>

      {!isCollapsed && (
        <>
          <div className="flex items-center gap-2">
             <button 
                onClick={() => setAutoRead(!autoRead)}
                className={`text-[9px] px-3 py-1.5 rounded-full border transition-all font-bold uppercase tracking-tighter flex items-center gap-2 ${
                  autoRead ? 'bg-blue-600/30 border-blue-500 text-blue-300' : 'bg-slate-800 border-slate-700 text-slate-500'
                }`}
              >
                <Volume2 size={12} />
                {autoRead ? 'Tự động đọc: Bật' : 'Tự động đọc: Tắt'}
              </button>
              <button 
                onClick={toggleListening}
                className={`text-[9px] px-3 py-1.5 rounded-full border transition-all font-bold uppercase tracking-tighter flex items-center gap-2 ${
                  isListening ? 'bg-red-600/30 border-red-500 text-red-400 animate-pulse' : 'bg-slate-800 border-slate-700 text-slate-500'
                }`}
              >
                {isListening ? <MicOff size={12} /> : <Mic size={12} />}
                {isListening ? 'Đang nghe...' : 'Hỏi thầy'}
              </button>
              <button 
                onClick={() => setIsTurbo(!isTurbo)}
                className={`text-[9px] px-3 py-1.5 rounded-full border transition-all font-bold uppercase tracking-tighter flex items-center gap-2 ${
                  isTurbo ? 'bg-emerald-600/30 border-emerald-500 text-emerald-400' : 'bg-slate-800 border-slate-700 text-slate-500'
                }`}
              >
                <Zap size={12} className={isTurbo ? 'animate-pulse' : ''} />
                {isTurbo ? 'Turbo: Gemini + GPT' : 'Standard'}
              </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
            <AnimatePresence mode="wait">
              <motion.div 
                key={isThinking ? 'thinking' : message}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                onClick={handleToggleRead}
                className={`bg-slate-900/60 backdrop-blur-md p-6 rounded-3xl border border-slate-700/50 text-sm leading-relaxed text-slate-200 shadow-inner relative group min-h-[140px] cursor-pointer transition-all hover:bg-slate-900/80 hover:border-blue-500/30 ${isReading ? 'ring-2 ring-blue-500/20' : ''}`}
              >
                {isThinking ? (
                  <div className="flex flex-col gap-6 py-8 items-center justify-center h-full">
                    <div className="relative">
                      <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
                      <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-400 w-4 h-4 animate-pulse" />
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <p className="text-[10px] text-blue-400 font-black uppercase tracking-[0.2em] animate-pulse">Thầy đang suy nghĩ...</p>
                      <p className="text-[8px] text-slate-600 uppercase tracking-widest">Phân tích cơ chế hóa học</p>
                    </div>
                  </div>
                ) : (
                   <>
                     <div className="prose prose-invert prose-sm max-w-none" dangerouslySetInnerHTML={{ 
                       __html: message.replace(/\n/g, '<br/>')
                         .replace(/\*\*(.*?)\*\*/g, '<strong class="text-blue-400 font-bold">$1</strong>')
                         .replace(/### (.*?)\n/g, '<h4 class="text-indigo-400 font-black mt-3 mb-1 uppercase tracking-wider text-xs">$1</h4>')
                     }} />
                     <div 
                       className={`absolute bottom-3 right-3 p-3 rounded-full transition-all shadow-lg flex items-center justify-center ${
                         isReading ? 'bg-red-600 text-white animate-pulse' : 
                         pendingPlay ? 'bg-yellow-600 text-white animate-pulse' :
                         isGenerating ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' :
                         'bg-blue-600/20 group-hover:bg-blue-600 text-blue-400 group-hover:text-white'
                       }`}
                       title={isReading ? "Dừng đọc" : pendingPlay ? "Đang chờ âm thanh..." : isGenerating ? "Đang chuẩn bị giọng nói..." : "Nghe thầy giảng bài"}
                     >
                       {isReading ? <Square size={18} fill="currentColor" /> : 
                        (pendingPlay || isGenerating) ? <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" /> : 
                        <Volume2 size={20} />}
                     </div>
                   </>
                )}
              </motion.div>
            </AnimatePresence>

            {diagramUrl && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-4 rounded-3xl overflow-hidden border border-slate-700 shadow-2xl relative group/img"
              >
                <img src={diagramUrl} alt="Sơ đồ minh họa" className="w-full h-auto object-cover" referrerPolicy="no-referrer" />
                <button 
                  onClick={() => setShowZoom(true)}
                  className="absolute top-3 right-3 p-2 bg-black/60 hover:bg-black/80 text-white rounded-xl opacity-0 group-hover/img:opacity-100 transition-opacity"
                >
                  <Maximize2 size={16} />
                </button>
                <div className="bg-slate-900/80 p-3 text-[10px] text-slate-400 italic text-center border-t border-slate-800">
                  Sơ đồ mô phỏng cơ chế phản ứng
                </div>
              </motion.div>
            )}
          </div>

          <div className="flex flex-col gap-3 mt-auto">
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={onGetHint}
                className="flex items-center justify-center gap-2 py-3 px-2 bg-slate-800/80 hover:bg-slate-700 rounded-2xl transition-all border border-slate-700 text-[9px] font-black uppercase tracking-wider group active:scale-95"
              >
                <Zap size={14} className="text-yellow-400" /> Cơ chế nâng cao
              </button>
              <button 
                onClick={handleGenerateVisual}
                disabled={isGeneratingDiagram || isThinking || !message}
                className="flex items-center justify-center gap-2 py-3 px-2 bg-indigo-600/20 hover:bg-indigo-600/40 rounded-2xl transition-all border border-indigo-500/30 text-[9px] font-black uppercase tracking-wider group active:scale-95 disabled:opacity-50"
              >
                {isGeneratingDiagram ? (
                  <Loader2 size={14} className="text-indigo-400 animate-spin" />
                ) : (
                  <ImageIcon size={14} className="text-indigo-400" />
                )}
                Sơ đồ minh họa
              </button>
            </div>

            <button 
              onClick={() => setShowExpList(true)}
              className="flex items-center justify-center gap-2 py-4 px-4 bg-blue-600 hover:bg-blue-500 rounded-2xl transition-all shadow-xl shadow-blue-900/40 text-[10px] font-black uppercase tracking-widest group active:scale-95"
            >
              <Library size={18} className="text-white" /> Thư viện Cánh Diều Full
            </button>
          </div>
        </>
      )}

      {isCollapsed && (
        <div className="flex flex-col items-center gap-6 mt-10">
           <button onClick={() => setIsCollapsed(false)} className="p-3 bg-slate-800 hover:bg-blue-600 text-slate-400 hover:text-white rounded-2xl transition-all shadow-lg">
             <Library size={24} />
           </button>
           <button onClick={toggleListening} className={`p-3 rounded-2xl transition-all shadow-lg ${isListening ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-800 hover:bg-blue-600 text-slate-400 hover:text-white'}`}>
             <Mic size={24} />
           </button>
        </div>
      )}

      {showZoom && diagramUrl && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-10 animate-in fade-in duration-300">
          <button 
            onClick={() => setShowZoom(false)}
            className="absolute top-10 right-10 p-4 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all"
          >
            <X size={32} />
          </button>
          <img 
            src={diagramUrl} 
            alt="Sơ đồ phóng to" 
            className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl animate-in zoom-in duration-500" 
            referrerPolicy="no-referrer"
          />
        </div>
      )}
      
      {showExpList && (
        <div className="absolute inset-0 z-50 p-6 bg-slate-950/98 backdrop-blur-3xl flex flex-col gap-5 animate-in fade-in slide-in-from-bottom-8 duration-500">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h4 className="font-black text-xl text-white flex items-center gap-3">
              <BookOpen size={24} className="text-indigo-400" /> Thí nghiệm KHTN 8, 9
            </h4>
            <button onClick={() => setShowExpList(false)} className="p-2 hover:bg-slate-800 rounded-2xl transition-all">
              <X size={24} className="text-slate-400 hover:text-white" />
            </button>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Tìm thí nghiệm, bài học..."
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-blue-500/50 outline-none transition-all"
                value={expSearch}
                onChange={(e) => setExpSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setExpCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${
                    expCategory === cat ? 'bg-blue-600 border-blue-400 text-white' : 'bg-slate-900 border-slate-700 text-slate-500 hover:border-slate-500'
                  }`}
                >
                  {cat === 'ALL' ? 'Tất cả' : cat}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-3">
            {filteredExperiments.length > 0 ? filteredExperiments.map((exp) => (
              <button
                key={exp.id}
                onClick={() => { onSelectExperiment(exp); setShowExpList(false); }}
                className="w-full p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/60 hover:bg-blue-600/10 transition-all text-left group flex items-center justify-between"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[8px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-black uppercase">{exp.category}</span>
                    <div className="text-[9px] text-blue-400 font-black uppercase tracking-widest">{exp.lesson}</div>
                  </div>
                  <div className="text-sm font-bold text-slate-100 group-hover:text-white">{exp.title}</div>
                  <div className="text-[11px] text-slate-500 line-clamp-1 italic mt-1">"{exp.expected}"</div>
                </div>
                <ChevronRight size={18} className="text-slate-700 group-hover:text-blue-500 transition-colors ml-4" />
              </button>
            )) : (
              <div className="flex flex-col items-center justify-center py-20 text-slate-600 gap-4">
                <Search size={48} className="opacity-20" />
                <p className="text-xs font-bold uppercase tracking-widest opacity-40">Không tìm thấy thí nghiệm</p>
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};
