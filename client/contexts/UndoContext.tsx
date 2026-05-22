'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import api from '../lib/axios';
import { toast } from 'sonner';
import { AnimatePresence } from 'framer-motion';
import { UndoToast } from '../components/ui/UndoToast';

export interface UndoAction {
  id: string;
  message: string;
  onUndo?: () => void;
  createdAt: number;
}

interface UndoContextType {
  pushUndoAction: (message: string, onUndo?: () => void) => void;
  undoLast: () => Promise<void>;
  activeAction: UndoAction | null;
  clearAction: () => void;
}

const UndoContext = createContext<UndoContextType | undefined>(undefined);

export const UndoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeAction, setActiveAction] = useState<UndoAction | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const clearAction = () => {
    setActiveAction(null);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const pushUndoAction = (message: string, onUndo?: () => void) => {
    clearAction();
    const action: UndoAction = {
      id: Math.random().toString(36).substring(7),
      message,
      onUndo,
      createdAt: Date.now(),
    };
    setActiveAction(action);

    // Auto-clear toast after 15 seconds
    timerRef.current = setTimeout(() => {
      setActiveAction(null);
    }, 15000);
  };

  const undoLast = async () => {
    if (!activeAction) return;
    const currentAction = activeAction;
    clearAction();

    try {
      const response = await api.post('/reversals/undo');
      if (response.data?.success) {
        toast.success(response.data.message || 'İşlem başarıyla geri alındı.');
        if (currentAction.onUndo) {
          currentAction.onUndo();
        }
      } else {
        toast.error('İşlem geri alınamadı.');
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'İşlem geri alınırken bir hata oluştu.';
      toast.error(errMsg);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check if Ctrl+Z is pressed, ignoring key combinations in input components if possible
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (activeAction) {
          // Check if active element is an input/textarea to avoid disrupting default editing undos
          const active = document.activeElement;
          const isInput = active && (
            active.tagName === 'INPUT' || 
            active.tagName === 'TEXTAREA' || 
            active.getAttribute('contenteditable') === 'true'
          );

          if (!isInput) {
            e.preventDefault();
            undoLast();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeAction]);

  return (
    <UndoContext.Provider value={{ pushUndoAction, undoLast, activeAction, clearAction }}>
      {children}
      <AnimatePresence>
        {activeAction && (
          <UndoToast
            key={activeAction.id}
            action={activeAction}
            onUndoClick={undoLast}
            onClose={clearAction}
          />
        )}
      </AnimatePresence>
    </UndoContext.Provider>
  );
};

export const useUndo = () => {
  const context = useContext(UndoContext);
  if (!context) {
    throw new Error('useUndo must be used within an UndoProvider');
  }
  return context;
};
