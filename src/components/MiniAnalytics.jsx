import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiActivity, FiPieChart, FiArrowUp } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { useScanHistory } from '../hooks/useScanHistory';

const MiniAnalytics = () => {
  const { darkMode } = useTheme();
  const { history } = useScanHistory();
  const [todayScans, setTodayScans] = useState(0);
  const [mostDetected, setMostDetected] = useState('None');
  const [distribution, setDistribution] = useState({});

  useEffect(() => {
    // Calculate today's scans
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayScans = history.filter(scan => {
      const scanDate = new Date(scan.timestamp);
      scanDate.setHours(0, 0, 0, 0);
      return scanDate.getTime() === today.getTime();
    });
    
    setTodayScans(todayScans.length);

    // Calculate most detected
    if (history.length > 0) {
      const counts = {};
      history.forEach(scan => {
        counts[scan.waste_type] = (counts[scan.waste_type] || 0) + 1;
      });
      
      let maxCount = 0;
      let maxType = 'None';
      Object.entries(counts).forEach(([type, count]) => {
        if (count > maxCount) {
          maxCount = count;
          maxType = type;
        }
      });
      
      setMostDetected(maxType);
      setDistribution(counts);
    }
  }, [history]);

  const wasteColors = {
    Plastic: '#3b82f6',
    Paper: '#f59e0b',
    Glass: '#10b981',
    Metal: '#64748b',
    Organic: '#22c55e',
    Cardboard: '#f97316',
    Trash: '#ef4444',
  };

  const totalScans = history.length || 1;
  const barData = Object.entries(distribution)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const maxBar = Math.max(...barData.map(d => d[1]), 1);

  const wasteEmojis = {
    Plastic: '🧴',
    Paper: '📄',
    Glass: '🫙',
    Metal: '🥫',
    Organic: '🍎',
    Cardboard: '📦',
    Trash: '🗑️',
  };

  return (
    <section className="py-8" style={{ backgroundColor: darkMode ? '#0a0f0d' : '#ffffff' }}>
      <div className="max-w-6xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl overflow-hidden"
          style={{ 
            backgroundColor: darkMode ? 'rgba(17, 25, 22, 0.8)' : 'rgba(255, 255, 255, 0.95)',
            border: `1px solid ${darkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(0, 0, 0, 0.08)'}`,
          }}
        >
          <div className="grid md:grid-cols-3 divide-x" style={{ borderColor: darkMode ? '#243a31' : '#e5e7eb' }}>
            {/* Today's Scans */}
            <div className="p-6 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <FiActivity className="text-emerald-400" />
                <span className="text-sm font-medium" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                  Today's Scans
                </span>
              </div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
                className="text-4xl font-bold text-emerald-400"
              >
                {todayScans}
              </motion.div>
              <div className="flex items-center justify-center gap-1 mt-2 text-green-400 text-sm">
                <FiArrowUp size={14} />
                <span>+12% from yesterday</span>
              </div>
            </div>

            {/* Most Detected */}
            <div className="p-6 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <FiTrendingUp className="text-blue-400" />
                <span className="text-sm font-medium" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                  Most Detected
                </span>
              </div>
              <div className="text-4xl font-bold" style={{ color: wasteColors[mostDetected] || '#6b7280' }}>
                {wasteEmojis[mostDetected] || '❓'}
              </div>
              <div className="mt-2 text-sm font-medium" style={{ color: darkMode ? '#d1d5db' : '#374151' }}>
                {mostDetected}
              </div>
            </div>

            {/* Distribution Preview */}
            <div className="p-6">
              <div className="flex items-center justify-center gap-2 mb-3">
                <FiPieChart className="text-purple-400" />
                <span className="text-sm font-medium" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                  Distribution
                </span>
              </div>
              
              <div className="space-y-2">
                {barData.length > 0 ? (
                  barData.map(([type, count], idx) => (
                    <div key={type} className="flex items-center gap-2">
                      <span className="text-xs w-4" style={{ color: wasteColors[type] || '#6b7280' }}>
                        {wasteEmojis[type]}
                      </span>
                      <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: darkMode ? '#1a2922' : '#e5e7eb' }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(count / maxBar) * 100}%` }}
                          transition={{ delay: idx * 0.1, duration: 0.5 }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: wasteColors[type] || '#22c55e' }}
                        />
                      </div>
                      <span className="text-xs w-6 text-right" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}>
                        {count}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-center" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}>
                    No data yet
                  </p>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default MiniAnalytics;
