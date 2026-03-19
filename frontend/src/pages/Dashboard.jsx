import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FaRecycle, 
  FaChartPie, 
  FaChartBar, 
  FaLeaf,
  FaNewspaper,
  FaIndustry,
  FaTrashAlt,
  FaBox,
  FaCalendarWeek,
  FaArrowUp,
  FaArrowDown,
  FaClock,
  FaCheckCircle
} from 'react-icons/fa';
import { useTheme } from '../context/ThemeContext';
import axios from 'axios';
import SystemHealthPanel from '../components/SystemHealthPanel';

const wasteIcons = {
  Plastic: <span className="text-2xl">🧴</span>,
  Paper: <FaNewspaper className="text-amber-500 text-xl" />,
  Glass: <span className="text-2xl">🫙</span>,
  Metal: <FaIndustry className="text-slate-500 text-xl" />,
  Organic: <FaLeaf className="text-green-500 text-xl" />,
  Cardboard: <FaBox className="text-orange-500 text-xl" />,
  Trash: <FaTrashAlt className="text-red-500 text-xl" />
};

const wasteColors = {
  Plastic: 'from-blue-400 to-blue-600',
  Paper: 'from-amber-400 to-amber-600',
  Glass: 'from-emerald-400 to-emerald-600',
  Metal: 'from-slate-400 to-slate-600',
  Organic: 'from-green-400 to-green-600',
  Cardboard: 'from-orange-400 to-orange-600',
  Trash: 'from-red-400 to-red-600'
};

const Dashboard = () => {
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
      console.error('Error fetching dashboard data:', error);
      setStats({
        total_scans: 0,
        waste_type_distribution: [],
        recycling_rate: 0
      });
    } finally {
      setLoading(false);
    }
  };

  // Calculate totals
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
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weekData = days.map(day => ({ day, count: 0, label: day }));
    const now = new Date();
    
    history.forEach(scan => {
      const scanDate = new Date(scan.timestamp);
      const daysAgo = Math.floor((now - scanDate) / (1000 * 60 * 60 * 24));
      if (daysAgo < 7) {
        const dayIndex = (scanDate.getDay() + 7 - daysAgo) % 7;
        weekData[dayIndex].count += 1;
      }
    });
    
    return weekData;
  };

  // Get recent scans
  const getRecentScans = () => {
    return history.slice(0, 5);
  };

  const distribution = getDistribution();
  const weeklyData = getWeeklyData();
  const recentScans = getRecentScans();
  const maxWeeklyCount = Math.max(...weeklyData.map(d => d.count), 1);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-24">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-eco-green-500 border-t-transparent"></div>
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
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
            📊 Dashboard
          </h1>
          <p className="mt-2" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
            Your waste management analytics at a glance
          </p>
        </motion.div>

        {/* System Health Panel */}
        <div className="mb-8">
          <SystemHealthPanel />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Scans */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl p-6"
            style={{ backgroundColor: darkMode ? '#1a2922' : '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-eco-green-400 to-eco-green-600 flex items-center justify-center">
                <FaRecycle className="text-white text-xl" />
              </div>
              <span className="flex items-center gap-1 text-green-500 text-sm font-medium">
                <FaArrowUp className="text-xs" /> 12%
              </span>
            </div>
            <h3 className="text-3xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
              {totalScans}
            </h3>
            <p className="text-sm mt-1" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
              Total Scans
            </p>
          </motion.div>

          {/* Recycling Rate */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl p-6"
            style={{ backgroundColor: darkMode ? '#1a2922' : '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                <FaCheckCircle className="text-white text-xl" />
              </div>
              <span className="flex items-center gap-1 text-green-500 text-sm font-medium">
                <FaArrowUp className="text-xs" /> 5%
              </span>
            </div>
            <h3 className="text-3xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
              {recyclingRate}%
            </h3>
            <p className="text-sm mt-1" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
              Recycling Rate
            </p>
          </motion.div>

          {/* This Week */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-2xl p-6"
            style={{ backgroundColor: darkMode ? '#1a2922' : '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center">
                <FaCalendarWeek className="text-white text-xl" />
              </div>
              <span className="flex items-center gap-1 text-red-500 text-sm font-medium">
                <FaArrowDown className="text-xs" /> 3%
              </span>
            </div>
            <h3 className="text-3xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
              {weeklyData.reduce((sum, d) => sum + d.count, 0)}
            </h3>
            <p className="text-sm mt-1" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
              This Week
            </p>
          </motion.div>

          {/* Today's Scans */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="rounded-2xl p-6"
            style={{ backgroundColor: darkMode ? '#1a2922' : '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
                <FaClock className="text-white text-xl" />
              </div>
            </div>
            <h3 className="text-3xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
              {history.filter(s => {
                const scanDate = new Date(s.timestamp);
                const today = new Date();
                return scanDate.toDateString() === today.toDateString();
              }).length}
            </h3>
            <p className="text-sm mt-1" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
              Today's Scans
            </p>
          </motion.div>
        </div>

        {/* Real-World Impact - Shows business value */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="rounded-2xl p-6 mb-8"
          style={{ 
            background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(20, 184, 166, 0.1))',
            border: '1px solid rgba(34, 197, 94, 0.3)'
          }}
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-eco-green-400 to-teal-500 flex items-center justify-center">
              <span className="text-xl">🌍</span>
            </div>
            <h2 className="text-xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
              Real-World Impact
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Waste Classified */}
            <div className="flex items-center gap-4 p-4 rounded-xl" style={{ backgroundColor: darkMode ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.5)' }}>
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center">
                <span className="text-2xl">🌱</span>
              </div>
              <div>
                <p className="text-3xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
                  120kg
                </p>
                <p className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                  Waste Classified & Properly Sorted
                </p>
              </div>
            </div>
            
            {/* Recyclable Detected */}
            <div className="flex items-center gap-4 p-4 rounded-xl" style={{ backgroundColor: darkMode ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.5)' }}>
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
                <span className="text-2xl">♻️</span>
              </div>
              <div>
                <p className="text-3xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
                  80%
                </p>
                <p className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                  Recyclable Materials Detected
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Waste Categories Distribution */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="rounded-2xl p-6"
            style={{ backgroundColor: darkMode ? '#1a2922' : '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
          >
            <div className="flex items-center gap-3 mb-6">
              <FaChartPie className="text-2xl text-eco-green-400" />
              <h2 className="text-xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
                Waste Categories
              </h2>
            </div>
            
            {distribution.length > 0 ? (
              <div className="space-y-4">
                {distribution.map((item, index) => (
                  <div key={item.type} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {wasteIcons[item.type] || <FaTrashAlt className="text-gray-500" />}
                        <span className="font-medium" style={{ color: darkMode ? '#d1d5db' : '#4b5563' }}>
                          {item.type}
                        </span>
                      </div>
                      <span className="text-sm font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
                        {item.count} ({item.percentage}%)
                      </span>
                    </div>
                    <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: darkMode ? '#243a31' : '#e5e7eb' }}>
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${item.percentage}%` }}
                        transition={{ delay: 0.6 + index * 0.1, duration: 0.5 }}
                        className={`h-full rounded-full bg-gradient-to-r ${wasteColors[item.type] || 'from-gray-400 to-gray-600'}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                <FaChartPie className="text-4xl mx-auto mb-3 opacity-50" />
                <p>No data yet. Start scanning waste!</p>
              </div>
            )}
          </motion.div>

          {/* Weekly Usage */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="rounded-2xl p-6"
            style={{ backgroundColor: darkMode ? '#1a2922' : '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
          >
            <div className="flex items-center gap-3 mb-6">
              <FaChartBar className="text-2xl text-eco-green-400" />
              <h2 className="text-xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
                Weekly Usage
              </h2>
            </div>
            
            <div className="flex items-end justify-between gap-2 h-48">
              {weeklyData.map((day, index) => (
                <div key={day.day} className="flex-1 flex flex-col items-center gap-2">
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${(day.count / maxWeeklyCount) * 100}%` }}
                    transition={{ delay: 0.7 + index * 0.1, duration: 0.5 }}
                    className="w-full rounded-t-lg bg-gradient-to-t from-eco-green-500 to-eco-green-400 min-h-[4px]"
                    style={{ minHeight: day.count > 0 ? '8px' : '4px' }}
                  />
                  <span className="text-xs" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                    {day.label}
                  </span>
                  <span className="text-xs font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
                    {day.count}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Recent Scans */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="rounded-2xl p-6"
          style={{ backgroundColor: darkMode ? '#1a2922' : '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
        >
          <h2 className="text-xl font-bold mb-6" style={{ color: darkMode ? '#fff' : '#111' }}>
            Recent Scans
          </h2>
          
          {recentScans.length > 0 ? (
            <div className="space-y-3">
              {recentScans.map((scan, index) => (
                <motion.div 
                  key={scan._id || index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 + index * 0.1 }}
                  className="flex items-center justify-between p-4 rounded-xl"
                  style={{ backgroundColor: darkMode ? '#0a0f0d' : '#f8fafc' }}
                >
                  <div className="flex items-center gap-3">
                    {wasteIcons[scan.waste_type] || <FaTrashAlt className="text-gray-500" />}
                    <div>
                      <p className="font-medium" style={{ color: darkMode ? '#fff' : '#111' }}>
                        {scan.waste_type}
                      </p>
                      <p className="text-xs" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                        {new Date(scan.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-eco-green-400">
                      {(scan.confidence * 100).toFixed(0)}%
                    </p>
                    <p className="text-xs" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                      confidence
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
              <FaRecycle className="text-4xl mx-auto mb-3 opacity-50" />
              <p>No scans yet. Start detecting waste!</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
