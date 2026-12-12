import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiTrash2, FiClock, FiCheckCircle, FiImage, FiX, FiSearch, FiFilter, FiArrowUp, FiArrowDown, FiDownload, FiFileText, FiCheckSquare, FiXSquare, FiEdit } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { useScanHistory } from '../hooks/useScanHistory';
import { getWasteInfo } from '../data/wasteInfo';

// Skeleton component for loading state
const HistorySkeleton = ({ darkMode }) => (
  <div className="space-y-6">
    {/* Header skeleton */}
    <div className="flex items-center justify-between">
      <div className="space-y-2">
        <div className="skeleton h-10 w-48" />
        <div className="skeleton h-5 w-64" />
      </div>
      <div className="skeleton h-10 w-32 rounded-lg" />
    </div>
    {/* Cards skeleton */}
    {[1, 2, 3, 4].map((i) => (
      <motion.div
        key={i}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: i * 0.1 }}
        className="rounded-xl p-4"
        style={{ backgroundColor: darkMode ? 'rgba(26, 41, 34, 0.5)' : 'rgba(255, 255, 255, 0.8)', border: '1px solid rgba(34, 197, 94, 0.2)' }}
      >
        <div className="flex gap-4">
          <div className="skeleton w-20 h-20 rounded-lg flex-shrink-0" />
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2">
              <div className="skeleton h-6 w-24 rounded-full" />
              <div className="skeleton h-4 w-16 rounded" />
            </div>
            <div className="skeleton h-4 w-48" />
            <div className="skeleton h-3 w-32" />
          </div>
        </div>
      </motion.div>
    ))}
  </div>
);

const History = () => {
  const { darkMode } = useTheme();
  const { history, clearHistory, removeFromHistory, error:historyError } = useScanHistory();
  const [selectedScan, setSelectedScan] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');
  
  // Bulk selection states
  const [selectedItems, setSelectedItems] = useState([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  // Toggle single item selection
  const toggleSelectItem = (id) => {
    setSelectedItems(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  // Select all items
  const selectAllItems = () => {
    setSelectedItems(filteredHistory.map(scan => scan.id));
  };

  // Clear selection
  const clearSelection = () => {
    setSelectedItems([]);
    setIsSelectionMode(false);
  };

  // Delete selected items
  const deleteSelectedItems = () => {
    selectedItems.forEach(id => removeFromHistory(id));
    clearSelection();
  };

  // Get unique waste types for filter dropdown
  const wasteTypes = useMemo(() => {
    const types = new Set(history.map(scan => scan.waste_type));
    return Array.from(types);
  }, [history]);

  // Filter and sort history
  const filteredHistory = useMemo(() => {
    let result = [...history];
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(scan => 
        scan.waste_type.toLowerCase().includes(query) ||
        scan.id.toLowerCase().includes(query)
      );
    }
    
    // Filter by waste type
    if (filterType !== 'all') {
      result = result.filter(scan => scan.waste_type === filterType);
    }
    
    // Sort by date
    result.sort((a, b) => {
      const dateA = new Date(a.timestamp);
      const dateB = new Date(b.timestamp);
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });
    
    return result;
  }, [history, searchQuery, filterType, sortOrder]);

  // Simulate loading state
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getWasteColor = (wasteType) => {
    const colors = {
      Plastic: 'text-blue-400 bg-blue-500/20 border-blue-500',
      Paper: 'text-amber-400 bg-amber-500/20 border-amber-500',
      Glass: 'text-emerald-400 bg-emerald-500/20 border-emerald-500',
      Metal: 'text-slate-400 bg-slate-500/20 border-slate-500',
      Organic: 'text-green-400 bg-green-500/20 border-green-500',
      Cardboard: 'text-orange-400 bg-orange-500/20 border-orange-500',
      Trash: 'text-red-400 bg-red-500/20 border-red-500',
    };
    return colors[wasteType] || 'text-purple-400 bg-purple-500/20 border-purple-500';
  };

  // Export to CSV
  const exportToCSV = () => {
    const headers = ['Date', 'Waste Type', 'Confidence (%)'];
    const rows = filteredHistory.map(scan => [
      formatDate(scan.timestamp),
      scan.waste_type,
      scan.confidence ? Math.round(scan.confidence * 100) : 'N/A'
    ]);
    
    const csvContent = [headers, ...rows]
      .map(row => row.join(','))
      .join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `smartbin-history-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  // Export to PDF (simple text-based)
  const exportToPDF = () => {
    const reportTitle = 'SmartBin AI - Scan History Report';
    const generatedDate = `Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`;
    
    let content = `${reportTitle}\n${'='.repeat(50)}\n${generatedDate}\n\n`;
    content += `Total Scans: ${filteredHistory.length}\n\n`;
    content += `${'Date'.padEnd(20)} | ${'Waste Type'.padEnd(15)} | Confidence\n`;
    content += `${'-'.repeat(20)}-+-${'-'.repeat(15)}-+-${'-'.repeat(10)}\n`;
    
    filteredHistory.forEach(scan => {
      const date = formatDate(scan.timestamp).padEnd(20);
      const wasteType = scan.waste_type.padEnd(15);
      const confidence = scan.confidence ? `${Math.round(scan.confidence * 100)}%` : 'N/A';
      content += `${date} | ${wasteType} | ${confidence}\n`;
    });
    
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `smartbin-report-${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="min-h-screen section-padding pt-24" style={{ 
      background: darkMode 
        ? 'linear-gradient(135deg, #0a0f0d 0%, #111916 50%, #0d1412 100%)' 
        : 'linear-gradient(135deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)'
    }}>
      <div className="max-w-4xl mx-auto">
        {/* Show skeleton while loading */}
        {isLoading ? (
          <HistorySkeleton darkMode={darkMode} />
        ) : (
          <div>
            {/* Header */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col md:flex-row md:items-center md:justify-between mb-8"
            >
              <div>
                <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: darkMode ? '#fff' : '#111' }}>
                  Scan <span className="text-emerald-400">History</span>
                </h1>
                <p style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                                      {historyError || "Your filtered scans"}
                </p>
              </div>
              
              <div className="flex gap-2 flex-wrap">
                {/* Selection Mode Toggle */}
                {filteredHistory.length > 0 && !isSelectionMode && (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setIsSelectionMode(true)}
                    className="px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium"
                    style={{ 
                      backgroundColor: darkMode ? '#1a2922' : '#fff',
                      border: '1px solid ' + (darkMode ? '#374151' : '#e5e7eb'),
                      color: darkMode ? '#fff' : '#111'
                    }}
                  >
                    <FiEdit size={16} />
                    Select
                  </motion.button>
                )}

                {/* Bulk Delete Button */}
                {isSelectionMode && (
                  <>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={selectAllItems}
                      className="px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium"
                      style={{ 
                        backgroundColor: darkMode ? '#1a2922' : '#fff',
                        border: '1px solid ' + (darkMode ? '#374151' : '#e5e7eb'),
                        color: darkMode ? '#fff' : '#111'
                      }}
                    >
                      <FiCheckSquare size={16} />
                      Select All
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={deleteSelectedItems}
                      disabled={selectedItems.length === 0}
                      className="px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium disabled:opacity-50"
                      style={{ 
                        backgroundColor: '#ef4444',
                        color: '#fff'
                      }}
                    >
                      <FiTrash2 size={16} />
                      Delete ({selectedItems.length})
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={clearSelection}
                      className="px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium"
                      style={{ 
                        backgroundColor: darkMode ? '#1a2922' : '#fff',
                        border: '1px solid ' + (darkMode ? '#374151' : '#e5e7eb'),
                        color: darkMode ? '#fff' : '#111'
                      }}
                    >
                      <FiX size={16} />
                      Cancel
                    </motion.button>
                  </>
                )}

                {/* Export Dropdown */}
                {filteredHistory.length > 0 && (
                  <div className="relative group">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium"
                      style={{ 
                        backgroundColor: darkMode ? '#1a2922' : '#fff',
                        border: '1px solid ' + (darkMode ? '#374151' : '#e5e7eb'),
                        color: darkMode ? '#fff' : '#111'
                      }}
                    >
                      <FiDownload size={16} />
                      Export
                    </motion.button>
                    {/* Dropdown Menu */}
                    <div className="absolute right-0 mt-2 w-48 rounded-xl overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10"
                      style={{ 
                        backgroundColor: darkMode ? '#1a2922' : '#fff',
                        border: '1px solid ' + (darkMode ? '#374151' : '#e5e7eb'),
                        boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
                      }}
                    >
                      <button
                        onClick={exportToCSV}
                        className="w-full px-4 py-3 flex items-center gap-3 text-left text-sm hover:bg-emerald-500/10 transition-colors"
                        style={{ color: darkMode ? '#d1d5db' : '#374151' }}
                      >
                        <FiFileText className="text-emerald-400" />
                        Download CSV
                      </button>
                      <button
                        onClick={exportToPDF}
                        className="w-full px-4 py-3 flex items-center gap-3 text-left text-sm hover:bg-emerald-500/10 transition-colors"
                        style={{ color: darkMode ? '#d1d5db' : '#374151' }}
                      >
                        <FiFileText className="text-red-400" />
                        Download Report
                      </button>
                    </div>
                  </div>
                )}
                
                <input 
                  type="text" 
                  placeholder="Search..." 
                  value={searchQuery} 
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-3 py-2 rounded-lg text-sm w-28" 
                  style={{ 
                    backgroundColor: darkMode ? '#1a2922' : '#fff', 
                    border: '1px solid ' + (darkMode ? '#374151' : '#e5e7eb'), 
                    color: darkMode ? '#fff' : '#111' 
                  }} 
                />
                <select 
                  value={filterType} 
                  onChange={(e) => setFilterType(e.target.value)}
                  className="px-3 py-2 rounded-lg text-sm" 
                  style={{ 
                    backgroundColor: darkMode ? '#1a2922' : '#fff', 
                    border: '1px solid ' + (darkMode ? '#374151' : '#e5e7eb'), 
                    color: darkMode ? '#fff' : '#111' 
                  }}
                >
                  <option value="all">All Types</option>
                  {wasteTypes.map(type => <option key={type} value={type}>{type}</option>)}
                </select>
                <button 
                  onClick={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest')}
                  className="px-3 py-2 rounded-lg text-sm" 
                  style={{ 
                    backgroundColor: darkMode ? '#1a2922' : '#fff', 
                    border: '1px solid ' + (darkMode ? '#374151' : '#e5e7eb'), 
                    color: darkMode ? '#d1d5db' : '#374151' 
                  }}
                >
                  {sortOrder === 'newest' ? 'Newest' : 'Oldest'}
                </button>
              </div>
            </motion.div>
            
            {history.length > 0 && (
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={clearHistory}
                className="px-4 py-2 rounded-full flex items-center gap-2"
                style={{ 
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: '#ef4444'
                }}
              >
                <FiTrash2 /> Clear All
              </motion.button>
            )}
            
            {/* No scans message */}
            {history.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-16"
              >
                <div className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center"
                  style={{ background: darkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.1)' }}
                >
                  <span className="text-5xl">📊</span>
                </div>
                <h3 className="text-xl font-semibold mb-2" style={{ color: darkMode ? '#fff' : '#111' }}>
                  📊 No scans yet
                </h3>
                <p style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                  Start by uploading an image to see your history here
                </p>
              </motion.div>
            ) : filteredHistory.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-16"
              >
                <p style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                  No results match your filters
                </p>
              </motion.div>
            ) : (
              <div className="space-y-4">
                {filteredHistory.map((scan, index) => (
                  <motion.div
                    key={scan.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="rounded-2xl p-4 flex items-center gap-4 cursor-pointer"
                    style={{ 
                      background: darkMode ? 'rgba(17, 25, 22, 0.8)' : 'rgba(255, 255, 255, 0.9)',
                      border: `1px solid ${selectedItems.includes(scan.id) ? '#22c55e' : (darkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(0, 0, 0, 0.05)')}`,
                    }}
                    onClick={() => isSelectionMode ? toggleSelectItem(scan.id) : setSelectedScan(scan)}
                  >
                    {/* Checkbox for selection mode */}
                    {isSelectionMode && (
                      <div 
                        className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
                        style={{ 
                          backgroundColor: selectedItems.includes(scan.id) ? '#22c55e' : 'transparent',
                          border: `2px solid ${selectedItems.includes(scan.id) ? '#22c55e' : (darkMode ? '#4b5563' : '#9ca3af')}`
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelectItem(scan.id);
                        }}
                      >
                        {selectedItems.includes(scan.id) && <FiCheckSquare className="w-4 h-4 text-white" />}
                      </div>
                    )}

                    {/* Image */}
                    <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0"
                      style={{ background: darkMode ? '#0a0f0d' : '#f3f4f6' }}
                    >
                      {scan.image ? (
                        <img src={scan.image} alt="Scan" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <FiImage className="w-6 h-6" style={{ color: darkMode ? '#4b5563' : '#9ca3af' }} />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getWasteColor(scan.waste_type)}`}>
                          {scan.waste_type}
                        </span>
                        <span className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                          {(scan.confidence * 100).toFixed(1)}%
                        </span>
                      </div>
                      <p className="text-sm" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}>
                        {formatDate(scan.timestamp)}
                      </p>
                    </div>

                    {/* Delete button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFromHistory(scan.id);
                      }}
                      className="p-2 rounded-full hover:bg-red-500/10 transition-colors"
                    >
                      <FiTrash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Detail Modal */}
        <AnimatePresence>
          {selectedScan && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
              onClick={() => setSelectedScan(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="rounded-3xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto"
                style={{ 
                  background: darkMode ? '#111916' : '#ffffff',
                  border: `1px solid ${darkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(0, 0, 0, 0.1)'}`
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
                    Scan Details
                  </h3>
                  <button
                    onClick={() => setSelectedScan(null)}
                    className="p-2 rounded-full hover:bg-black/10"
                  >
                    <FiX className="w-5 h-5" />
                  </button>
                </div>

                {/* Image */}
                {selectedScan.image && (
                  <img 
                    src={selectedScan.image} 
                    alt="Scan" 
                    className="w-full rounded-xl mb-4"
                  />
                )}

                {/* Result */}
                <div className="flex items-center gap-3 mb-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getWasteColor(selectedScan.waste_type)}`}>
                    {selectedScan.waste_type}
                  </span>
                  <span className="text-lg font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
                    {(selectedScan.confidence * 100).toFixed(1)}% confidence
                  </span>
                </div>

                {/* Time */}
                <p className="text-sm mb-4" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}>
                  <FiClock className="inline mr-2" />
                  {formatDate(selectedScan.timestamp)}
                </p>

                {/* Disposal Tips */}
                {(() => {
                  const info = getWasteInfo(selectedScan.waste_type);
                  return (
                    <div className="rounded-xl p-4" style={{ 
                      background: darkMode ? 'rgba(17, 25, 22, 0.6)' : 'rgba(240, 242, 245, 0.8)',
                      border: `1px solid ${darkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(0, 0, 0, 0.05)'}`
                    }}>
                      <h4 className="font-semibold mb-2" style={{ color: darkMode ? '#fff' : '#111' }}>
                        Disposal Tips
                      </h4>
                      <ul className="space-y-1">
                        {info.tips.slice(0, 3).map((tip, i) => (
                          <li key={i} className="text-sm flex items-start gap-2" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                            <FiCheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })()}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default History;
