
import React, { useMemo } from 'react';
import { Container } from '../types';
import { motion } from 'framer-motion';
import { X, ZoomIn, Atom, Sparkles } from 'lucide-react';

interface MicroscopeViewProps {
  container: Container;
  onClose: () => void;
}

export const MicroscopeView: React.FC<MicroscopeViewProps> = ({ container, onClose }) => {
  const particles = useMemo(() => {
    const list: any[] = [];
    container.contents.forEach((item, idx) => {
      const count = Math.min(Math.max(Math.floor(item.amount / 2), 10), 40);
      for (let i = 0; i < count; i++) {
        list.push({
          id: `${item.chemical.id}-${i}`,
          color: item.chemical.baseColor,
          formula: item.chemical.formula,
          size: Math.random() * 8 + 4,
          x: Math.random() * 100,
          y: Math.random() * 100,
          duration: Math.random() * 4 + 2,
          delay: Math.random() * 2,
          type: item.chemical.type,
          tempEffect: container.temperature / 100,
        });
      }
    });
    return list;
  }, [container.contents, container.temperature]);

  const bonds = useMemo(() => {
    const bondList: any[] = [];
    // Simple bonding logic: particles of same type close to each other
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const p1 = particles[i];
        const p2 = particles[j];
        if (p1.formula === p2.formula) {
          const dist = Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
          if (dist < 10) {
            bondList.push({ id: `${p1.id}-${p2.id}`, p1, p2 });
          }
        }
      }
    }
    return bondList.slice(0, 50); // Limit bonds for performance
  }, [particles]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-500">
      <div className="relative w-full max-w-4xl aspect-square md:aspect-video flex flex-col items-center justify-center p-8">
        
        {/* Header */}
        <div className="absolute top-8 left-8 right-8 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg border border-blue-400/30">
              <ZoomIn className="text-white w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight uppercase">Chế độ Hiển vi</h2>
              <p className="text-xs text-blue-400 font-bold uppercase tracking-widest">Quan sát cấu trúc phân tử: {container.name}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition-all text-white group"
          >
            <X size={24} className="group-hover:rotate-90 transition-transform" />
          </button>
        </div>

        {/* Microscope Lens */}
        <div className="relative w-[500px] h-[500px] rounded-full border-[12px] border-slate-800 shadow-[0_0_100px_rgba(59,130,246,0.2)] overflow-hidden bg-slate-900 group">
          {/* Lens Reflection */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 pointer-events-none z-20" />
          <div className="absolute top-10 left-10 w-32 h-32 bg-white/5 blur-3xl rounded-full pointer-events-none z-20" />
          
          {/* Grid lines */}
          <div className="absolute inset-0 opacity-10 pointer-events-none z-10" 
               style={{ backgroundImage: 'radial-gradient(#3b82f6 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

          {/* Bonds */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-30">
            {bonds.map((b) => (
              <line 
                key={b.id}
                x1={`${b.p1.x}%`}
                y1={`${b.p1.y}%`}
                x2={`${b.p2.x}%`}
                y2={`${b.p2.y}%`}
                stroke={b.p1.color}
                strokeWidth="1"
                strokeDasharray="2 2"
              />
            ))}
          </svg>

          {/* Particles */}
          <div className="absolute inset-0">
            {particles.length > 0 ? (
              particles.map((p) => (
                <motion.div
                  key={p.id}
                  className="absolute rounded-full flex items-center justify-center"
                  style={{
                    left: `${p.x}%`,
                    top: `${p.y}%`,
                    width: p.size,
                    height: p.size,
                    backgroundColor: p.color,
                    boxShadow: `0 0 15px ${p.color}88`,
                  }}
                  animate={{
                    x: [0, (Math.random() * 40 - 20) * (1 + p.tempEffect), 0],
                    y: [0, (Math.random() * 40 - 20) * (1 + p.tempEffect), 0],
                    scale: [1, 1.1 + p.tempEffect * 0.2, 1],
                    rotate: [0, 180, 360],
                  }}
                  transition={{
                    duration: p.duration / (1 + p.tempEffect),
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: p.delay,
                  }}
                >
                  <span className="text-[4px] font-black text-white/60 pointer-events-none">{p.formula}</span>
                </motion.div>
              ))
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-4 text-slate-600">
                <Atom size={64} className="opacity-20 animate-spin-slow" />
                <p className="text-sm font-bold uppercase tracking-widest opacity-40">Không có vật chất hữu hình</p>
              </div>
            )}

            {/* Gas Bubbles in Microscope */}
            {container.visualState.hasGas && (
              [...Array(20)].map((_, i) => (
                <motion.div
                  key={`gas-${i}`}
                  className="absolute rounded-full bg-white/20 border border-white/30 blur-[1px]"
                  style={{
                    left: `${Math.random() * 100}%`,
                    bottom: '-10%',
                    width: Math.random() * 30 + 10,
                    height: Math.random() * 30 + 10,
                  }}
                  animate={{
                    y: -600,
                    x: [0, Math.random() * 50 - 25, 0],
                    opacity: [0, 0.6, 0],
                  }}
                  transition={{
                    duration: Math.random() * 3 + 2,
                    repeat: Infinity,
                    delay: Math.random() * 5,
                    ease: "linear",
                  }}
                />
              ))
            )}
          </div>

          {/* Vignette */}
          <div className="absolute inset-0 shadow-[inset_0_0_80px_rgba(0,0,0,0.8)] pointer-events-none z-30" />
        </div>

        {/* Info Panel */}
        <div className="mt-12 flex gap-8">
          <div className="flex flex-col items-center gap-2">
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nhiệt độ</div>
            <div className="text-2xl font-mono font-black text-white">{container.temperature.toFixed(1)}°C</div>
          </div>
          <div className="w-px h-12 bg-slate-800" />
          <div className="flex flex-col items-center gap-2">
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Trạng thái</div>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${container.visualState.hasGas ? 'bg-green-500 animate-pulse' : 'bg-blue-500'}`} />
              <span className="text-sm font-bold text-slate-300">{container.visualState.hasGas ? 'Đang giải phóng khí' : 'Ổn định'}</span>
            </div>
          </div>
          <div className="w-px h-12 bg-slate-800" />
          <div className="flex flex-col items-center gap-2">
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Thành phần</div>
            <div className="flex gap-1">
              {container.contents.map((c, i) => (
                <span key={i} className="px-2 py-0.5 rounded bg-blue-600/20 text-blue-400 text-[10px] font-bold border border-blue-500/30">
                  {c.chemical.formula}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Decorative background elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/5 blur-[120px] rounded-full pointer-events-none" />
      </div>
    </div>
  );
};
