import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { 
  FaRecycle, 
  FaChartPie, 
  FaChartBar, 
  FaLeaf,
  FaBox,
  FaNewspaper,
  FaIndustry,
  FaTrashAlt,
  FaCalendarAlt,
  FaArrowUp,
  FaArrowDown,
  FaClock,
  FaLeaf as FaEco,
  FaWater,
  FaOilCan,
  FaTree,
  FaPercentage
} from 'react-icons/fa';
import { useTheme } from '../context/ThemeContext';

const wasteIcons = {
  Plastic: <FaRecycle className="text-blue-500 text-xl" />,
  Paper: <FaNewspaper className="text-amber-500 text-xl" />,
  Glass: <span className="text-2xl">🫙</span>,
  Metal: <FaIndustry className="text-slate-500 text-xl" />,
  Organic: <FaLeaf className="text-green-500 text-xl" />,
  Cardboard: <FaBox className="text-orange-500 text-xl" />,
  Trash: <FaTrashAlt className="text-red-500 text-xl" />
};

const wasteColors = {
  Plastic: { bg: 'bg-blue-500', gradient: 'from-blue-400 to-blue-600', hex: '#3b82f6' },
  Paper: { bg: 'bg-amber-500', gradient: 'from-amber-400 to-amber-600', hex: '#f59e0b' },
  Glass: { bg: 'bg-emerald-500', gradient: 'from-emerald-400 to-emerald-600', hex: '#10b981' },
  Metal: { bg: 'bg-slate-500', gradient: 'from-slate-400 to-slate-600', hex: '#64748b' },
  Organic: { bg: 'bg-green-500', gradient: 'from-green-400 to-green-600', hex: '#22c55e' },
  Cardboard: { bg: 'bg-orange-500', gradient: 'from-orange-400 to-orange-600', hex: '#f97316' },
  Trash: { bg: 'bg-red-500', gradient: 'from-red-400 to-red-600', hex: '#ef4444' }
};

const Analytics = () => {
  const { darkMode } = useTheme();
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const statsRes = await axios.get('http://localhost:8005/api/history/statistics');
      const historyRes = await axios.get('http://localhost:8005/api/history?limit=100');
      
      setStats(statsRes.data.data);
      setHistory(historyRes.data.data.scans || []);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      setStats({
        total_scans: 0,
        waste_type_distribution: [],
        recycling_rate: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const totalScans = stats?.total_scans || 0;
  const recyclingRate = stats?.recycling_rate || 0;

  const getDistribution = () => {
    if (!stats?.waste_type_distribution) return [];
    return stats.waste_type_distribution.map(item => ({
      type: item._id,
      count: item.count,
      percentage: totalScans > 0 ? ((item.count / totalScans) * 100).toFixed(1) : 0
    })).sort((a, b) => b.count - a.count);
  };

  // Calculate weekly data
  const getWeeklyData = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weekData = days.map(day => ({ day, count: 0 }));
    const now = new Date();
    
    history.forEach(scan => {
      const scanDate = new Date(scan.timestamp);
      const daysAgo = Math.floor((now - scanDate) / (1000 * 60 * 60 * 24));
      if (daysAgo < 7) {
        const dayIndex = (scanDate.getDay() + 6) % 7; // Mon = 0
        weekData[dayIndex].count += 1;
      }
    });
    
    return weekData;
  };

  // Environmental impact calculations
  const getImpact = () => {
    const dist = getDistribution();
    const plastic = dist.find(d => d.type === 'Plastic')?.count || 0;
    const paper = dist.find(d => d.type === 'Paper')?.count || 0;
    const organic = dist.find(d => d.type === 'Organic')?.count || 0;
    const glass = dist.find(d => d.type === 'Glass')?.count || 0;
    const metal = dist.find(d => d.type === 'Metal')?.count || 0;
    const cardboard = dist.find(d => d.type === 'Cardboard')?.count || 0;

    return {
      co2Saved: (plastic + glass + metal + cardboard) * 0.5, // kg
      treesSaved: Math.floor((paper + cardboard) * 0.1),
      waterSaved: (plastic + paper + cardboard) * 2, // liters
      energySaved: (plastic + metal + glass) * 3 // kWh
    };
  };

  const distribution = getDistribution();
  const weeklyData = getWeeklyData();
  const impact = getImpact();
  const maxWeeklyCount = Math.max(...weeklyData.map(d => d.count), 1);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-24">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen section-padding pt-28" style={{ 
      background: darkMode 
        ? 'linear-gradient(135deg, #0a0f0d 0%, #111916 50%, #0d1412 100%)' 
        : 'linear-gradient(135deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)'
    }}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">📊</span>
            <h1 className="text-3xl md:text-4xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
              Analytics Dashboard
            </h1>
          </div>
          <p className="text-lg" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
            Deriving insights from user behavior and waste patterns
          </p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Total Scans */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl p-5"
            style={{ 
              background: darkMode ? 'rgba(17, 25, 22, 0.8)' : '#ffffff',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                <FaRecycle className="text-white" />
              </div>
              <span className="flex items-center gap-1 text-green-500 text-xs font-medium">
                <FaArrowUp size={10} /> 12%
              </span>
            </div>
            <h3 className="text-2xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
              {totalScans}
            </h3>
            <p className="text-xs mt-1" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
              Total Scans
            </p>
          </motion.div>

          {/* Recycling Rate */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="rounded-2xl p-5"
            style={{ 
              background: darkMode ? 'rgba(17, 25, 22, 0.8)' : '#ffffff',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                <FaPercentage className="text-white" />
              </div>
              <span className="flex items-center gap-1 text-blue-500 text-xs font-medium">
                <FaArrowUp size={10} /> 5%
              </span>
            </div>
            <h3 className="text-2xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
              {recyclingRate}%
            </h3>
            <p className="text-xs mt-1" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
              Recycling Rate
            </p>
          </motion.div>

          {/* This Week */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl p-5"
            style={{ 
              background: darkMode ? 'rgba(17, 25, 22, 0.8)' : '#ffffff',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center">
                <FaCalendarAlt className="text-white" />
              </div>
              <span className="flex items-center gap-1 text-red-500 text-xs font-medium">
                <FaArrowDown size={10} /> 3%
              </span>
            </div>
            <h3 className="text-2xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
              {weeklyData.reduce((sum, d) => sum + d.count, 0)}
            </h3>
            <p className="text-xs mt-1" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
              This Week
            </p>
          </motion.div>

          {/* CO2 Saved */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="rounded-2xl p-5"
            style={{ 
              background: darkMode ? 'rgba(17, 25, 22, 0.8)' : '#ffffff',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
                <FaTree className="text-white" />
              </div>
            </div>
            <h3 className="text-2xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
              {impact.co2Saved.toFixed(1)} kg
            </h3>
            <p className="text-xs mt-1" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
              CO₂ Saved
            </p>
          </motion.div>
        </div>

        {/* Charts Section */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Bar Chart - Waste Types */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-2xl p-6"
            style={{ 
              background: darkMode ? 'rgba(17, 25, 22, 0.8)' : '#ffffff',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
            }}
          >
            <div className="flex items-center gap-3 mb-6">
              <FaChartBar className="text-2xl text-emerald-400" />
              <h2 className="text-xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
                Waste Types Distribution
              </h2>
            </div>
            
            {distribution.length > 0 ? (
              <div className="space-y-4">
                {distribution.map((item, index) => (
                  <div key={item.type} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {wasteIcons[item.type] || <FaTrashAlt className="text-gray-500" />}
                        <span className="font-medium text-sm" style={{ color: darkMode ? '#d1d5db' : '#4b5563' }}>
                          {item.type}
                        </span>
                      </div>
                      <span className="text-sm font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
                        {item.count} ({item.percentage}%)
                      </span>
                    </div>
                    <div className="h-3 rounded-full overflow-hidden" style={{ background: darkMode ? '#1a2922' : '#e5e7eb' }}>
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${item.percentage}%` }}
                        transition={{ delay: 0.4 + index * 0.1, duration: 0.5 }}
                        className={`h-full rounded-full bg-gradient-to-r ${wasteColors[item.type]?.gradient || 'from-gray-400 to-gray-600'}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                <FaChartBar className="text-4xl mx-auto mb-3 opacity-50" />
                <p>No data yet</p>
              </div>
            )}
          </motion.div>

          {/* Pie Chart - Distribution */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="rounded-2xl p-6"
            style={{ 
              background: darkMode ? 'rgba(17, 25, 22, 0.8)' : '#ffffff',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
            }}
          >
            <div className="flex items-center gap-3 mb-6">
              <FaChartPie className="text-2xl text-emerald-400" />
              <h2 className="text-xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
                Composition Analysis
              </h2>
            </div>
            
            {distribution.length > 0 ? (
              <div className="flex items-center justify-center">
                {/* Pie Chart Visualization */}
                <div className="relative w-48 h-48">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    {distribution.reduce((acc, item, index) => {
                      const percentage = parseFloat(item.percentage);
                      const offset = acc.offset;
                      acc.elements.push(
                        <circle
                          key={item.type}
                          cx="50"
                          cy="50"
                          r="40"
                          fill="transparent"
                          stroke={wasteColors[item.type]?.hex || '#64748b'}
                          strokeWidth="20"
                          strokeDasharray={`${percentage * 2.51} ${251 - percentage * 2.51}`}
                          strokeDashoffset={-offset}
                          className="transition-all duration-500"
                        />
                      );
                      acc.offset += percentage * 2.51;
                      return acc;
                    }, { elements: [], offset: 0 }).elements}
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-2xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
                        {totalScans}
                      </p>
                      <p className="text-xs" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                        Total
                      </p>
                    </div>
                  </div>
                </div>

                {/* Legend */}
                <div className="ml-6 space-y-2">
                  {distribution.map(item => (
                    <div key={item.type} className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ background: wasteColors[item.type]?.hex || '#64748b' }}
                      />
                      <span className="text-xs" style={{ color: darkMode ? '#d1d5db' : '#4b5563' }}>
                        {item.type} ({item.percentage}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                <FaChartPie className="text-4xl mx-auto mb-3 opacity-50" />
                <p>No data yet</p>
              </div>
            )}
          </motion.div>
        </div>

        {/* Weekly Usage Graph */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-2xl p-6 mb-8"
          style={{ 
            background: darkMode ? 'rgba(17, 25, 22, 0.8)' : '#ffffff',
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
          }}
        >
          <div className="flex items-center gap-3 mb-6">
            <FaCalendarAlt className="text-2xl text-emerald-400" />
            <h2 className="text-xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
              Weekly Usage Pattern
            </h2>
          </div>
          
          <div className="flex items-end justify-between gap-2 h-40">
            {weeklyData.map((day, index) => (
              <div key={day.day} className="flex-1 flex flex-col items-center gap-2">
                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: `${(day.count / maxWeeklyCount) * 100}%` }}
                  transition={{ delay: 0.5 + index * 0.1, duration: 0.5 }}
                  className="w-full rounded-t-lg bg-gradient-to-t from-emerald-500 to-emerald-400 min-h-[4px]"
                  style={{ minHeight: day.count > 0 ? '8px' : '4px' }}
                />
                <span className="text-xs font-medium" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                  {day.day}
                </span>
                <span className="text-xs font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
                  {day.count}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Environmental Impact */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="rounded-2xl p-6"
          style={{ 
            background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(20, 184, 166, 0.1))',
            border: '1px solid rgba(34, 197, 94, 0.2)'
          }}
        >
          <div className="flex items-center gap-3 mb-6">
            <FaEco className="text-2xl text-emerald-400" />
            <h2 className="text-xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
              🌱 Environmental Impact
            </h2>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 rounded-xl" style={{ background: darkMode ? 'rgba(17, 25, 22, 0.6)' : 'rgba(255,255,255,0.6)' }}>
              <FaTree className="text-3xl mx-auto mb-2 text-green-500" />
              <p className="text-2xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>{impact.treesSaved}</p>
              <p className="text-xs" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>Trees Saved</p>
            </div>
            <div className="text-center p-4 rounded-xl" style={{ background: darkMode ? 'rgba(17, 25, 22, 0.6)' : 'rgba(255,255,255,0.6)' }}>
              <FaIndustry className="text-3xl mx-auto mb-2 text-amber-500" />
              <p className="text-2xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>{impact.co2Saved.toFixed(1)}</p>
              <p className="text-xs" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>kg CO₂ Saved</p>
            </div>
            <div className="text-center p-4 rounded-xl" style={{ background: darkMode ? 'rgba(17, 25, 22, 0.6)' : 'rgba(255,255,255,0.6)' }}>
              <FaWater className="text-3xl mx-auto mb-2 text-blue-500" />
              <p className="text-2xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>{impact.waterSaved}</p>
              <p className="text-xs" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>L Water Saved</p>
            </div>
            <div className="text-center p-4 rounded-xl" style={{ background: darkMode ? 'rgba(17, 25, 22, 0.6)' : 'rgba(255,255,255,0.6)' }}>
              <FaOilCan className="text-3xl mx-auto mb-2 text-purple-500" />
              <p className="text-2xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>{impact.energySaved}</p>
              <p className="text-xs" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>kWh Energy Saved</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Analytics;
