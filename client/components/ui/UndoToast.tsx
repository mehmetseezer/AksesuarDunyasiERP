import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, X } from 'lucide-react';

interface UndoToastProps {
  action: {
    id: string;
    message: string;
    createdAt: number;
  };
  onUndoClick: () => void;
  onClose: () => void;
}

export const UndoToast: React.FC<UndoToastProps> = ({ action, onUndoClick, onClose }) => {
  const duration = 15000; // 15 seconds
  const [timeLeft, setTimeLeft] = useState(duration);

  useEffect(() => {
    const startTime = action.createdAt;
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, duration - elapsed);
      setTimeLeft(remaining);

      if (remaining <= 0) {
        clearInterval(interval);
        onClose();
      }
    }, 50); // Smooth 20fps progress update

    return () => clearInterval(interval);
  }, [action, onClose]);

  const percentage = (timeLeft / duration) * 100;
  const radius = 16;
  const strokeWidth = 3;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="fixed bottom-6 right-6 z-[9999] pointer-events-auto">
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        className="flex items-center gap-4 pl-4 pr-3 py-3 rounded-2xl bg-slate-950/95 border border-slate-800/80 shadow-2xl backdrop-blur-xl max-w-md min-w-[320px] text-white overflow-hidden relative font-sans"
      >
        {/* Glow backdrop effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 to-indigo-500/10 pointer-events-none" />

        {/* Circular progress with Rotate icon in center */}
        <div className="relative flex items-center justify-center w-10 h-10 flex-shrink-0">
          <svg className="w-full h-full transform -rotate-90">
            {/* Background circle */}
            <circle
              cx="20"
              cy="20"
              r={radius}
              className="stroke-slate-800"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            {/* Animated progress circle */}
            <circle
              cx="20"
              cy="20"
              r={radius}
              className="stroke-indigo-400 transition-all duration-75 ease-linear"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>
          <RotateCcw className="absolute w-4 h-4 text-indigo-300 animate-pulse" />
        </div>

        {/* Message and instruction */}
        <div className="flex-1 flex flex-col gap-0.5">
          <p className="text-sm font-medium text-slate-100 leading-snug pr-2">
            {action.message}
          </p>
          <span className="text-[10px] text-indigo-300/80 font-mono tracking-wide">
            Kısayol: CTRL + Z
          </span>
        </div>

        {/* Action Button & Close Button */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            onClick={onUndoClick}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-500 hover:bg-indigo-400 active:bg-indigo-600 text-white transition-all shadow-md shadow-indigo-500/20 hover:shadow-indigo-500/40 cursor-pointer"
          >
            Geri Al
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 active:bg-slate-700/60 transition-colors cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
