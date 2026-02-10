
import React, { useState, useRef, useEffect } from 'react';

interface TimerOverlayProps {
  timeLeft: number;
  onExpand: () => void;
}

const TimerOverlay: React.FC<TimerOverlayProps> = ({ timeLeft, onExpand }) => {
  const [position, setPosition] = useState({ x: 20, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef({ x: 0, y: 0 });

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    const touch = e.touches[0];
    offsetRef.current = {
      x: touch.clientX - position.x,
      y: touch.clientY - position.y
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    setPosition({
      x: touch.clientX - offsetRef.current.x,
      y: touch.clientY - offsetRef.current.y
    });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  return (
    <div 
      ref={dragRef}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        touchAction: 'none',
      }}
      className={`fixed z-[200] bg-black text-white px-5 py-2.5 rounded-full flex items-center gap-2 shadow-2xl border border-white/20 active:scale-95 transition-transform cursor-move ${isDragging ? 'opacity-70 scale-105' : ''}`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseDown={(e) => {
        setIsDragging(true);
        offsetRef.current = {
          x: e.clientX - position.x,
          y: e.clientY - position.y
        };
      }}
      onMouseMove={(e) => {
        if (!isDragging) return;
        setPosition({
          x: e.clientX - offsetRef.current.x,
          y: e.clientY - offsetRef.current.y
        });
      }}
      onMouseUp={() => setIsDragging(false)}
      onMouseLeave={() => setIsDragging(false)}
      onDoubleClick={onExpand}
    >
      <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
      <span className="font-black tabular-nums text-sm">{formatTime(timeLeft)}</span>
    </div>
  );
};

export default TimerOverlay;
