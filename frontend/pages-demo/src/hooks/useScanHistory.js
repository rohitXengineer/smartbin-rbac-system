import { useState, useEffect } from 'react';

const STORAGE_KEY = 'smartbin_scan_history';

export const useScanHistory = () => {
  const [history, setHistory] = useState([]);

  // Load history from window.demoStore on mount
  useEffect(() => {
    const saved = window.demoStore.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load history:', e);
      }
    }
  }, []);

  // Save to window.demoStore whenever history changes
  const saveHistory = (newHistory) => {
    setHistory(newHistory);
    window.demoStore.setItem(STORAGE_KEY, JSON.stringify(newHistory));
  };

  const addToHistory = (scan) => {
    const newScan = {
      ...scan,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString()
    };
    const updated = [newScan, ...history].slice(0, 20); // Keep last 20 scans
    saveHistory(updated);
    return newScan;
  };

  const removeFromHistory = (id) => {
    const snapshot = JSON.parse(window.demoStore.getItem(STORAGE_KEY) || "[]");
    saveHistory(snapshot.filter(item => item.id !== id));
  };

  const clearHistory = () => {
    saveHistory([]);
  };

  return {
    history,
    addToHistory,
    removeFromHistory,
    clearHistory
  };
};
