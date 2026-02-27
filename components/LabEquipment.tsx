
import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Container } from '../types';
import { INDICATOR_RULES } from '../constants';
import { Trash2, Wind, AlertCircle, Move, Thermometer, Flame, Zap, Sparkles } from 'lucide-react';

interface EquipmentProps {
  container: Container;
  isSelected: boolean;
  onClick: () => void;
  onClean: () => void;
  onMove: (x: number, y: number) => void;
}

export const LabEquipment: React.FC<EquipmentProps> = ({ container, isSelected, onClick, onClean, onMove }) => {
  const [precipitateAlpha, setPrecipitateAlpha] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [explosionActive, setExplosionActive] = useState(false);
  const [isSettling, setIsSettling] = useState(false);
  
  const dragRef = useRef<{ startX: number; startY: number; initialX: number; initialY: number } | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const totalVolume = container.contents.reduce((acc, curr) => acc + curr.amount, 0);
  const fillPercentage = totalVolume > 0 ? Math.min(Math.max((totalVolume / container.capacity) * 100, 20), 92) : 0;
  const isOverfilled = totalVolume >= container.capacity;
  
  const hasAlkaliMetal = container.contents.some(item => ['Na', 'K'].includes(item.chemical.formula));
  const isReactingViolently = hasAlkaliMetal && container.visualState.hasGas;

  const displayLiquidColor = useMemo(() => {
    const contents = container.contents;
    const formulas = contents.map(c => c.chemical.formula);
    const acids = contents.filter(c => c.chemical.type === 'ACID');
    const bases = contents.filter(c => c.chemical.type === 'BASE');

    const totalMolesH = acids.reduce((sum, item) => sum + (item.amount * (item.chemical.concentration || 1)) / 1000, 0);
    const totalMolesOH = bases.reduce((sum, item) => sum + (item.amount * (item.chemical.concentration || 1)) / 1000, 0);

    if (formulas.includes('Litmus')) {
      if (totalMolesH > totalMolesOH * 1.05) return INDICATOR_RULES.litmus.acid;
      if (totalMolesOH > totalMolesH * 1.05) return INDICATOR_RULES.litmus.base;
      return INDICATOR_RULES.litmus.neutral;
    }
    
    if (formulas.includes('C20H14O4')) { // Phenolphthalein
      if (totalMolesOH > totalMolesH * 1.05) return INDICATOR_RULES.phen.base;
      return INDICATOR_RULES.phen.neutral;
    }

    return container.visualState.color;
  }, [container.contents, container.visualState.color]);

  const playSound = (type: 'fizz' | 'boom') => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      if (type === 'fizz') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100 + Math.random() * 50, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800 + Math.random() * 200, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.03, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.6);
        gain.gain.setValueAtTime(0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      }
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.5);
    } catch (e) { /* Audio fallback */ }
  };

  useEffect(() => {
    if (isReactingViolently) {
      setExplosionActive(true);
      playSound('boom');
      const timer = setTimeout(() => setExplosionActive(false), 3000);
      return () => clearTimeout(timer);
    } else if (container.visualState.hasGas) {
      playSound('fizz');
    }
  }, [isReactingViolently, container.visualState.hasGas]);

  useEffect(() => {
    if (container.visualState.precipitate) {
      setPrecipitateAlpha(1);
      const timer = setTimeout(() => setIsSettling(true), 10000);
      return () => clearTimeout(timer);
    } else {
      setPrecipitateAlpha(0);
      setIsSettling(false);
    }
  }, [container.visualState.precipitate]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: container.position.x,
      initialY: container.position.y
    };
    e.stopPropagation();
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && dragRef.current) {
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        onMove(dragRef.current.initialX + dx, dragRef.current.initialY + dy);
      }
    };
    const handleMouseUp = () => {
      setIsDragging(false);
      dragRef.current = null;
    };
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, onMove]);

  const bubbles = useMemo(() => {
    const isGasOrBoiling = container.visualState.hasGas || container.visualState.isBoiling;
    if (!isGasOrBoiling) return [];
    
    const intensity = container.visualState.gasIntensity || (container.visualState.isBoiling ? 0.8 : 0.3);
    const bubbleCount = Math.floor(intensity * (isReactingViolently ? 300 : 200));
    
    return [...Array(bubbleCount)].map((_, i) => {
      const size = Math.random() * (intensity * 12 + 2) + 1;
      // Higher intensity = faster rise (shorter duration)
      const duration = (Math.random() * 1.2 + 0.4) / (intensity * 2.5 + 0.5);
      const delay = Math.random() * 3;
      
      return {
        left: Math.random() * 92 + 4,
        size,
        duration,
        delay,
        jitter: Math.random() * (intensity * 80) - (intensity * 40),
        wobble: Math.random() * 10 - 5,
      };
    });
  }, [container.visualState.hasGas, container.visualState.isBoiling, container.visualState.gasIntensity, isReactingViolently]);

  const precipitateParticles = useMemo(() => {
    if (!container.visualState.precipitate) return [];
    return [...Array(400)].map((_, i) => ({
      left: Math.random() * 96 + 2,
      initialTop: Math.random() * 70 + 5,
      size: Math.random() * 1.8 + 0.2,
      fallDuration: Math.random() * 12000 + 18000, 
      delay: Math.random() * 5000,
      opacity: Math.random() * 0.5 + 0.4,
      sway: Math.random() * 20 - 10
    }));
  }, [container.visualState.precipitate]);

  const sparks = useMemo(() => {
    if (!explosionActive) return [];
    return [...Array(30)].map((_, i) => ({
      left: 50,
      top: 50,
      angle: Math.random() * Math.PI * 2,
      distance: Math.random() * 100 + 50,
      duration: Math.random() * 0.5 + 0.5,
      size: Math.random() * 3 + 1
    }));
  }, [explosionActive]);

  const renderLiquid = () => (
    <div 
      className={`absolute bottom-0 left-[-15%] right-[-15%] transition-all duration-[1200ms] ease-in-out liquid-wave ${container.visualState.isBoiling ? 'animate-shake' : ''}`}
      style={{ 
        height: `${fillPercentage}%`, 
        background: `linear-gradient(to bottom, rgba(255,255,255,0.1) 0%, ${displayLiquidColor} 10%, ${displayLiquidColor} 90%, rgba(0,0,0,0.1) 100%)`,
        boxShadow: `inset 0 10px 40px rgba(255,255,255,0.2), inset 0 -10px 40px rgba(0,0,0,0.2)`,
        borderRadius: container.type === 'TEST_TUBE' ? '0 0 100px 100px' : '0'
      }}
    >
      <div className={`absolute top-0 left-0 right-0 h-4 bg-white/40 blur-[3px] opacity-50 ${container.visualState.isBoiling ? 'animate-pulse scale-y-150' : ''}`} />

      {explosionActive && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 z-30 pointer-events-none">
          <div className="absolute inset-0 bg-orange-500 blur-[60px] animate-pulse rounded-full opacity-70" />
          <div className="absolute inset-8 bg-yellow-200 blur-2xl animate-ping rounded-full opacity-60" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles className="text-white w-24 h-24 animate-bounce drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]" fill="currentColor" />
          </div>
          {sparks.map((s, i) => (
            <div 
              key={i}
              className="absolute w-1 h-1 bg-yellow-400 rounded-full animate-out fade-out duration-1000"
              style={{
                left: '50%',
                top: '50%',
                transform: `translate(${Math.cos(s.angle) * s.distance}px, ${Math.sin(s.angle) * s.distance}px)`,
                transition: `all ${s.duration}s ease-out`
              }}
            />
          ))}
        </div>
      )}

      {bubbles.length > 0 && (
        <div className="absolute inset-0 flex pointer-events-none overflow-hidden">
          {bubbles.map((b, i) => (
            <div 
              key={i} 
              className="bubble-particle absolute bottom-0 bg-white/40 rounded-full border border-white/20" 
              style={{ 
                left: `${b.left}%`,
                width: `${b.size}px`,
                height: `${b.size}px`,
                '--duration': `${b.duration}s`,
                '--jitter': `${b.jitter}px`,
                '--wobble': `${b.wobble}px`,
                animationDelay: `${b.delay}s`,
              } as any} 
            />
          ))}
        </div>
      )}

      {container.visualState.precipitate && (
        <div 
          className="absolute inset-0 pointer-events-none overflow-hidden" 
          style={{ opacity: precipitateAlpha, transition: 'opacity 4s ease-in' }}
        >
          {precipitateParticles.map((p, i) => (
            <div 
              key={i} 
              className="absolute rounded-full blur-[0.2px]"
              style={{ 
                left: `${p.left}%`,
                top: `${p.initialTop}%`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: container.visualState.precipitateColor,
                opacity: p.opacity,
                transform: isSettling ? `translate(calc(${p.sway}px), ${85 - p.initialTop}vh)` : 'translate(0, 0)',
                transition: isSettling 
                  ? `transform ${p.fallDuration}ms cubic-bezier(0.15, 0.45, 0.45, 0.95) ${p.delay}ms` 
                  : 'none',
              }}
            />
          ))}

          <div className="absolute bottom-0 left-0 right-0 h-1/3 transition-all duration-[25000ms] ease-out" 
               style={{ 
                 background: `linear-gradient(to top, ${container.visualState.precipitateColor}f2 0%, ${container.visualState.precipitateColor}88 65%, transparent 100%)`,
                 transform: isSettling ? 'translateY(0)' : 'translateY(100%)',
                 opacity: isSettling ? 0.98 : 0,
                 filter: 'blur(4px)',
                 boxShadow: `0 -8px 25px ${container.visualState.precipitateColor}77`
               }} />
        </div>
      )}
    </div>
  );

  return (
    <div 
      className={`absolute bottom-24 left-1/2 flex flex-col items-center group/equipment transition-transform duration-100 ${isOverfilled ? 'animate-shake' : ''} ${isDragging ? 'z-50 cursor-grabbing' : 'z-20'}`}
      style={{ transform: `translate(calc(-50% + ${container.position.x}px), ${container.position.y}px)` }}
    >
      <div className="absolute -top-24 flex gap-3 opacity-0 group-hover/equipment:opacity-100 transition-all duration-300 z-50">
        <button onMouseDown={handleMouseDown} className="p-3.5 bg-blue-600/90 hover:bg-blue-500 rounded-2xl border border-blue-400/50 text-white shadow-2xl transition-transform active:scale-90">
          <Move size={18} />
        </button>
        <button onClick={(e) => { e.stopPropagation(); onClean(); }} className="p-3.5 bg-red-600/90 hover:bg-red-500 rounded-2xl border border-red-400/50 text-white shadow-2xl transition-transform active:scale-90">
          <Trash2 size={18} />
        </button>
      </div>

      {(container.temperature > 60 || container.visualState.isBoiling) && (
        <div className="absolute -top-64 inset-x-0 flex flex-col items-center pointer-events-none z-0">
           {[...Array(container.visualState.isBoiling ? 24 : 12)].map((_, i) => (
             <div key={i} className="w-18 h-64 bg-white/15 blur-[45px] rounded-full animate-vapor-rise" 
                  style={{ 
                    animationDelay: `${i * (container.visualState.isBoiling ? 0.04 : 0.35)}s`, 
                    marginLeft: `${(i - 6) * 16}px`, 
                    animationDuration: container.visualState.isBoiling ? '0.5s' : '3.5s',
                    opacity: container.visualState.isBoiling ? 0.75 : 0.3
                  }} />
           ))}
        </div>
      )}

      {isOverfilled && <div className="absolute -top-32 left-1/2 -translate-x-1/2 text-red-500 animate-bounce z-50"><AlertCircle size={44} /></div>}

      {container.visualState.hasSmoke && (
        <div className="absolute -top-80 inset-x-0 flex flex-col items-center pointer-events-none z-10">
          {[...Array(15)].map((_, i) => (
            <div 
              key={i} 
              className="absolute w-24 h-24 rounded-full blur-[40px] animate-vapor-rise"
              style={{
                backgroundColor: container.visualState.smokeColor || '#ffffff',
                animationDelay: `${i * 0.2}s`,
                left: `${50 + (Math.random() * 40 - 20)}%`,
                opacity: 0.4,
                animationDuration: '4s'
              }}
            />
          ))}
        </div>
      )}

      <div 
        onClick={onClick} 
        className={`relative cursor-pointer transition-all duration-700 transform 
          ${isSelected ? 'scale-110 -translate-y-4 shadow-[0_0_120px_rgba(59,130,246,0.25)]' : 'hover:scale-105'}
          ${isSelected ? 'ring-[5px] ring-blue-500/70 border-blue-400 outline outline-[12px] outline-blue-500/5' : 'border-transparent'}
          ${container.visualState.isLuminous ? 'shadow-[0_0_100px_var(--glow-color)]' : ''}
        `}
        style={{ 
          borderRadius: container.type === 'TEST_TUBE' ? '0 0 100px 100px' : '0',
          '--glow-color': container.visualState.glowColor || '#ffffff'
        } as any}
      >
        {container.visualState.isLuminous && (
          <div 
            className="absolute inset-[-40px] blur-[60px] rounded-full animate-pulse z-0"
            style={{ backgroundColor: container.visualState.glowColor || '#ffffff', opacity: 0.3 }}
          />
        )}
        {isSelected && <div className="absolute -inset-56 bg-blue-500/10 blur-[150px] rounded-full animate-pulse" />}
        
        {container.type === 'BEAKER' && (
          <div className={`w-48 h-60 border-[6px] border-slate-300/15 rounded-b-[3.5rem] border-t-0 bg-white/5 backdrop-blur-3xl overflow-hidden shadow-2xl relative ${isSelected ? 'border-blue-400/50' : ''}`}>
             {renderLiquid()}
          </div>
        )}

        {container.type === 'ERLENMEYER' && (
          <div className={`w-60 h-72 border-[6px] border-slate-300/15 bg-white/5 backdrop-blur-3xl overflow-hidden shadow-2xl relative ${isSelected ? 'border-blue-400/50' : ''}`} style={{ clipPath: 'polygon(43% 0%, 57% 0%, 57% 20%, 100% 100%, 0% 100%, 43% 20%)' }}>
             {renderLiquid()}
          </div>
        )}

        {container.type === 'TEST_TUBE' && (
          <div className={`w-20 h-72 border-[6px] border-slate-300/15 rounded-b-full border-t-0 bg-white/5 backdrop-blur-3xl overflow-hidden shadow-2xl relative ${isSelected ? 'border-blue-400/50' : ''}`}>
             {renderLiquid()}
          </div>
        )}
      </div>

      <div className={`mt-10 flex flex-col items-center transition-all ${isSelected ? 'text-blue-400 font-black scale-110' : 'text-slate-500'}`}>
          <div className="text-[15px] font-black uppercase tracking-[0.3em] drop-shadow-lg">{container.name}</div>
          <div className="flex items-center gap-2 mt-4 bg-slate-900/95 px-7 py-3 rounded-2xl border border-slate-700/80 shadow-2xl backdrop-blur-xl">
            <Thermometer size={14} className={container.temperature > 50 ? 'text-orange-500 drop-shadow-[0_0_5px_rgba(249,115,22,0.6)]' : 'text-blue-400'} />
            <span className="text-[13px] font-mono font-black text-white">{container.temperature.toFixed(0)}°C</span>
          </div>
      </div>
    </div>
  );
};
