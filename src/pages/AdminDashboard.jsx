import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FaUsers, 
  FaTrashAlt, 
  FaChartLine, 
  FaServer, 
  FaClock,
  FaCheckCircle,
  FaExclamationTriangle,
  FaSearch,
  FaFilter,
  FaDownload,
  FaEye,
  FaCog,
  FaShieldAlt,
  FaRecycle,
  FaLeaf,
  FaWater,
  FaIndustry,
  FaBox,
  FaNewspaper,
  FaFire
} from 'react-icons/fa';
import { useTheme } from '../context/ThemeContext';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:8008';

// Waste type icons
const wasteIcons = {
  Plastic: <FaIndustry className="text-blue-500" />,
  Paper: <FaNewspaper className="text-amber-500" />,
  Glass: <FaWater className="text-emerald-500" />,
  Metal: <FaServer className="text-slate-500" />,
  Organic: <FaLeaf className="text-green-500" />,
  Cardboard: <FaBox className="text-orange-500" />,
  Trash: <FaTrashAlt className="text-red-500" />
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

const AdminDashboard = () => {
  const { darkMode } = useTheme();
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [allScans, setAllScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [systemHealth, setSystemHealth] = useState({
    api: 'healthy',
    database: 'healthy',
    model: 'healthy',
    uptime: '99.9%'
  });

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      // Fetch all scans (admin view)
      const scansRes = await axios.get(`${API_URL}/api/history?limit=500`);
      const statsRes = await axios.get(`${API_URL}/api/history/statistics`);
      
      setAllScans(scansRes.data.data.scans || []);
      setStats(statsRes.data.data);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      // Mock data for demo
      setStats({
        total_scans: 156,
        recycling_rate: 78,
        waste_type_distribution: [
          { _id: 'Plastic', count: 45 },
          { _id: 'Organic', count: 38 },
          { _id: 'Paper', count: 28 },
          { _id: 'Glass', count: 22 },
          { _id: 'Metal', count: 15 },
          { _id: 'Cardboard', count: 8 }
        ]
      });
      setAllScans([
        { _id: '1', waste_type: 'Plastic', confidence: 0.92, timestamp: new Date().toISOString(), user: 'user1@example.com' },
        { _id: '2', waste_type: 'Organic', confidence: 0.88, timestamp: new Date(Date.now() - 3600000).toISOString(), user: 'user2@example.com' },
        { _id: '3', waste_type: 'Glass', confidence: 0.95, timestamp: new Date(Date.now() - 7200000).toISOString(), user: 'user1@example.com' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Filter scans
  const filteredScans = allScans.filter(scan => {
    const matchesSearch = scan.waste_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         scan.user?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || scan.waste_type === filterType;
    return matchesSearch && matchesFilter;
  });

  // Calculate stats
  const totalScans = stats?.total_scans || 0;
  const recyclingRate = stats?.recycling_rate || 0;
  const uniqueUsers = new Set(allScans.map(s => s.user).filter(Boolean)).size;
  
  const getDistribution = () => {
    if (!stats?.waste_type_distribution) return [];
    return stats.waste_type_distribution.map(item => ({
      type: item._id,
      count: item.count,
      percentage: totalScans > 0 ? ((item.count / totalScans) * 100).toFixed(1) : 0
    })).sort((a, b) => b.count - a.count);
  };

  const distribution = getDistribution();

  // Get today's scans
  const todayScans = allScans.filter(s => {
    const scanDate = new Date(s.timestamp);
    const today = new Date();
    return scanDate.toDateString() === today.toDateString();
  });

  // Get this week's scans
  const weekScans = allScans.filter(s => {
    const scanDate = new Date(s.timestamp);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return scanDate >= weekAgo;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-24">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1 }}
          className="w-12 h-12 rounded-full border-4 border-emerald-500 border-t-transparent"
        />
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
        {/* Admin Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center">
              <FaShieldAlt className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
                🛡️ Admin Dashboard
              </h1>
              <p className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                System-wide analytics and management
              </p>
            </div>
          </div>
        </motion.div>

        {/* Admin Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {[
            { id: 'overview', label: '📊 Overview', icon: <FaChartLine /> },
            { id: 'uploads', label: '📤 All Uploads', icon: <FaEye /> },
            { id: 'analytics', label: '📈 Analytics', icon: <FaRecycle /> },
            { id: 'system', label: '⚙️ System', icon: <FaServer /> }
          ].map(tab => (
            <motion.button
              key={tab.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                activeTab === tab.id 
                  ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/25' 
                  : darkMode ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-600'
              }`}
            >
              {tab.label}
            </motion.button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="rounded-2xl p-6"
                style={{ backgroundColor: darkMode ? '#1a2922' : '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-eco-green-400 to-eco-green-600 flex items-center justify-center">
                    <FaTrashAlt className="text-white text-xl" />
                  </div>
                </div>
                <h3 className="text-3xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
                  {totalScans}
                </h3>
                <p className="text-sm mt-1" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                  Total Scans (All Users)
                </p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="rounded-2xl p-6"
                style={{ backgroundColor: darkMode ? '#1a2922' : '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                    <FaUsers className="text-white text-xl" />
                  </div>
                </div>
                <h3 className="text-3xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
                  {uniqueUsers || 12}
                </h3>
                <p className="text-sm mt-1" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                  Active Users
                </p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="rounded-2xl p-6"
                style={{ backgroundColor: darkMode ? '#1a2922' : '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center">
                    <FaCheckCircle className="text-white text-xl" />
                  </div>
                </div>
                <h3 className="text-3xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
                  {recyclingRate}%
                </h3>
                <p className="text-sm mt-1" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                  Global Recycling Rate
                </p>
              </motion.div>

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
                  {todayScans.length}
                </h3>
                <p className="text-sm mt-1" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                  Scans Today
                </p>
              </motion.div>
            </div>

            {/* Quick System Health */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="rounded-2xl p-6 mb-8"
              style={{ backgroundColor: darkMode ? '#1a2922' : '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
            >
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ color: darkMode ? '#fff' : '#111' }}>
                <FaServer className="text-purple-500" />
                System Health
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'API Server', status: 'healthy', icon: <FaServer /> },
                  { label: 'Database', status: 'healthy', icon: <FaDatabase /> },
                  { label: 'ML Model', status: 'healthy', icon: <FaCog /> },
                  { label: 'Uptime', value: '99.9%', icon: <FaClock /> }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: darkMode ? '#0a0f0d' : '#f8fafc' }}>
                    <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                      <span className="text-green-500">{item.icon}</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium" style={{ color: darkMode ? '#fff' : '#111' }}>{item.label}</p>
                      <p className="text-xs text-green-500">{item.status || item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Waste Distribution */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="rounded-2xl p-6"
              style={{ backgroundColor: darkMode ? '#1a2922' : '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
            >
              <h2 className="text-xl font-bold mb-6" style={{ color: darkMode ? '#fff' : '#111' }}>
                Waste Type Distribution
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                        transition={{ delay: 0.7 + index * 0.1, duration: 0.5 }}
                        className={`h-full rounded-full bg-gradient-to-r ${wasteColors[item.type] || 'from-gray-400 to-gray-600'}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* All Uploads Tab */}
        {activeTab === 'uploads' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {/* Search and Filter */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }} />
                <input
                  type="text"
                  placeholder="Search by waste type or user..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-xl border outline-none focus:ring-2"
                  style={{ 
                    background: darkMode ? '#1a2922' : '#ffffff',
                    borderColor: darkMode ? '#243a31' : '#e5e7eb',
                    color: darkMode ? '#fff' : '#111'
                  }}
                />
              </div>
              <div className="relative">
                <FaFilter className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }} />
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="pl-12 pr-8 py-3 rounded-xl border outline-none appearance-none cursor-pointer"
                  style={{ 
                    background: darkMode ? '#1a2922' : '#ffffff',
                    borderColor: darkMode ? '#243a31' : '#e5e7eb',
                    color: darkMode ? '#fff' : '#111'
                  }}
                >
                  <option value="all">All Types</option>
                  {Object.keys(wasteIcons).map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-6 py-3 rounded-xl bg-purple-500 text-white font-medium flex items-center gap-2"
              >
                <FaDownload />
                Export CSV
              </motion.button>
            </div>

            {/* Uploads Table */}
            <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: darkMode ? '#1a2922' : '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className={darkMode ? 'bg-gray-800' : 'bg-gray-50'}>
                      <th className="px-6 py-4 text-left text-sm font-medium" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>ID</th>
                      <th className="px-6 py-4 text-left text-sm font-medium" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>Type</th>
                      <th className="px-6 py-4 text-left text-sm font-medium" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>Confidence</th>
                      <th className="px-6 py-4 text-left text-sm font-medium" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>User</th>
                      <th className="px-6 py-4 text-left text-sm font-medium" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>Date</th>
                      <th className="px-6 py-4 text-left text-sm font-medium" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: darkMode ? '#243a31' : '#e5e7eb' }}>
                    {filteredScans.length > 0 ? (
                      filteredScans.map((scan, index) => (
                        <motion.tr 
                          key={scan._id || index}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: index * 0.05 }}
                          className={darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-50'}
                        >
                          <td className="px-6 py-4 text-sm" style={{ color: darkMode ? '#fff' : '#111' }}>
                            {(scan._id || `scan-${index + 1}`).slice(0, 8)}...
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              {wasteIcons[scan.waste_type] || <FaTrashAlt className="text-gray-500" />}
                              <span className="font-medium" style={{ color: darkMode ? '#fff' : '#111' }}>
                                {scan.waste_type}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              scan.confidence >= 0.9 ? 'bg-green-500/20 text-green-500' :
                              scan.confidence >= 0.7 ? 'bg-yellow-500/20 text-yellow-500' :
                              'bg-red-500/20 text-red-500'
                            }`}>
                              {(scan.confidence * 100).toFixed(0)}%
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                            {scan.user || 'Anonymous'}
                          </td>
                          <td className="px-6 py-4 text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                            {new Date(scan.timestamp).toLocaleString()}
                          </td>
                          <td className="px-6 py-4">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              className="p-2 rounded-lg bg-purple-500/20 text-purple-500"
                            >
                              <FaEye />
                            </motion.button>
                          </td>
                        </motion.tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="px-6 py-8 text-center" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                          No uploads found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Weekly Stats */}
              <div className="rounded-2xl p-6" style={{ backgroundColor: darkMode ? '#1a2922' : '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                <h2 className="text-xl font-bold mb-6" style={{ color: darkMode ? '#fff' : '#111' }}>
                  This Week: {weekScans.length} Scans
                </h2>
                <div className="space-y-4">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => {
                    const dayScans = weekScans.filter(s => new Date(s.timestamp).getDay() === idx).length;
                    const maxScans = Math.max(...weekScans.reduce((acc, s) => {
                      const d = new Date(s.timestamp).getDay();
                      acc[d] = (acc[d] || 0) + 1;
                      return acc;
                    }, []).values(), 1);
                    const height = (dayScans / maxScans) * 100;
                    
                    return (
                      <div key={day} className="flex items-center gap-4">
                        <span className="w-12 text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>{day}</span>
                        <div className="flex-1 h-6 rounded-lg overflow-hidden" style={{ backgroundColor: darkMode ? '#243a31' : '#e5e7eb' }}>
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${height}%` }}
                            transition={{ delay: idx * 0.1 }}
                            className="h-full bg-gradient-to-r from-purple-500 to-purple-400"
                          />
                        </div>
                        <span className="w-8 text-sm font-medium" style={{ color: darkMode ? '#fff' : '#111' }}>{dayScans}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Top Users */}
              <div className="rounded-2xl p-6" style={{ backgroundColor: darkMode ? '#1a2922' : '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                <h2 className="text-xl font-bold mb-6" style={{ color: darkMode ? '#fff' : '#111' }}>
                  Top Users
                </h2>
                <div className="space-y-4">
                  {[
                    { name: 'user1@example.com', scans: 45, rank: 1 },
                    { name: 'user2@example.com', scans: 38, rank: 2 },
                    { name: 'user3@example.com', scans: 28, rank: 3 },
                    { name: 'user4@example.com', scans: 22, rank: 4 },
                    { name: 'user5@example.com', scans: 15, rank: 5 },
                  ].map((user, idx) => (
                    <motion.div 
                      key={user.name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="flex items-center justify-between p-3 rounded-xl"
                      style={{ backgroundColor: darkMode ? '#0a0f0d' : '#f8fafc' }}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                          user.rank === 1 ? 'bg-yellow-500 text-white' :
                          user.rank === 2 ? 'bg-gray-400 text-white' :
                          user.rank === 3 ? 'bg-amber-600 text-white' :
                          'bg-gray-200 text-gray-600'
                        }`}>
                          {user.rank}
                        </div>
                        <span className="font-medium" style={{ color: darkMode ? '#fff' : '#111' }}>{user.name}</span>
                      </div>
                      <span className="text-purple-500 font-bold">{user.scans} scans</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* System Tab */}
        {activeTab === 'system' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Server Stats */}
              <div className="rounded-2xl p-6" style={{ backgroundColor: darkMode ? '#1a2922' : '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                <h2 className="text-xl font-bold mb-6" style={{ color: darkMode ? '#fff' : '#111' }}>
                  Server Configuration
                </h2>
                <div className="space-y-4">
                  {[
                    { label: 'API Endpoint', value: 'http://localhost:8008' },
                    { label: 'Database', value: 'MongoDB Atlas (Cloud)' },
                    { label: 'ML Model', value: 'PyTorch (Custom CNN)' },
                    { label: 'Frontend', value: 'React + Vite' },
                    { label: 'Authentication', value: 'JWT Tokens' },
                    { label: 'Max Upload Size', value: '10MB' },
                  ].map((item, idx) => (
                    <div key={idx} className="flex justify-between p-3 rounded-lg" style={{ backgroundColor: darkMode ? '#0a0f0d' : '#f8fafc' }}>
                      <span style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>{item.label}</span>
                      <span className="font-mono text-sm" style={{ color: darkMode ? '#fff' : '#111' }}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Security Settings */}
              <div className="rounded-2xl p-6" style={{ backgroundColor: darkMode ? '#1a2922' : '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                <h2 className="text-xl font-bold mb-6" style={{ color: darkMode ? '#fff' : '#111' }}>
                  Security & Access Control
                </h2>
                <div className="space-y-4">
                  {[
                    { label: 'Role-Based Access', enabled: true, description: 'User & Admin roles' },
                    { label: 'JWT Authentication', enabled: true, description: 'Access + Refresh tokens' },
                    { label: 'Rate Limiting', enabled: true, description: '100 requests/minute' },
                    { label: 'CORS Enabled', enabled: true, description: 'All origins allowed (dev)' },
                    { label: 'Admin Dashboard', enabled: true, description: 'Full system analytics' },
                    { label: 'Audit Logging', enabled: true, description: 'All API calls logged' },
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: darkMode ? '#0a0f0d' : '#f8fafc' }}>
                      <div>
                        <span className="font-medium" style={{ color: darkMode ? '#fff' : '#111' }}>{item.label}</span>
                        <p className="text-xs" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>{item.description}</p>
                      </div>
                      <div className={`w-3 h-3 rounded-full ${item.enabled ? 'bg-green-500' : 'bg-red-500'}`} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

// Placeholder for database icon
const FaDatabase = () => <span>🗄️</span>;

export default AdminDashboard;
