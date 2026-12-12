import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { 
  FiActivity, FiZap, FiCpu, FiCheck, FiX, FiServer, 
  FiTrendingUp, FiClock, FiRefreshCw, FiAlertCircle
} from 'react-icons/fi';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8008';

const SystemHealthPanel = () => {
  const { darkMode } = useTheme();
  const [modelStatus, setModelStatus] = useState('idle');
  const [responseTime, setResponseTime] = useState('—');
  const [avgResponseTime, setAvgResponseTime] = useState('—');
  const [uptime, setUptime] = useState('0h 0m');
  const [apiAvailable, setApiAvailable] = useState(true);
  const [modelVersion] = useState('idle');
  const [requestCount, setRequestCount] = useState(0);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);

  const responseTimeHistory = [];

  const calculateAvgResponseTime = useCallback(() => {
    if (responseTimeHistory.length === 0) return '—';
    const sum = responseTimeHistory.reduce((a, b) => a + b, 0);
    return Math.round(sum / responseTimeHistory.length);
  }, []);

  useEffect(() => {
    const fetchStatus = async () => {
      setIsLoading(true);
      try {
        const startTime = Date.now();
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);
        
        const response = await fetch(`${API_BASE}/api/status`, {
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        
        if (response.ok) {
          const data = await response.json();
          const elapsed = Date.now() - startTime;
          
          responseTimeHistory.push(elapsed);
          if (responseTimeHistory.length > 10) {
            responseTimeHistory.shift();
          }
          
          setResponseTime(elapsed);
          setAvgResponseTime(calculateAvgResponseTime());
          setApiAvailable(true);
          setRequestCount(data.performance?.totalRequests ?? 0);
          setLastUpdate(new Date());
          
          if (data.model) {
            setModelStatus(data.model.status);
          }
          if (data.performance?.uptime) {
            setUptime(data.performance.uptime);
          }
        } else {
          setApiAvailable(false);
          setResponseTime('—');
          setAvgResponseTime('—');
        }
      } catch (error) {
        setApiAvailable(false);
          setResponseTime('—');
          setAvgResponseTime('—');
      } finally {
        setIsLoading(false);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 10000);
    return () => clearInterval(interval);
  }, [calculateAvgResponseTime]);

  const getStatusColor = () => {
    if (!apiAvailable) return 'bg-red-500';
    if (modelStatus === 'active') return 'bg-emerald-500';
    return 'bg-yellow-500';
  };

  const getStatusText = () => {
    if (!apiAvailable) return 'Offline';
    if (modelStatus === 'active') return 'Active';
    return 'Demo';
  };

  const metrics = [
    { 
      label: 'API Status', 
      value: getStatusText(), 
      icon: <FiServer />,
      status: apiAvailable ? 'good' : 'error',
      color: apiAvailable ? 'text-emerald-400' : 'text-red-400'
    },
    { 
      label: 'Response Time', 
      value: `${responseTime}ms`, 
      subValue: `Avg: ${avgResponseTime}ms`,
      icon: <FiZap />,
      status: responseTime < 300 ? 'good' : responseTime < 500 ? 'warning' : 'error',
      color: responseTime < 300 ? 'text-emerald-400' : responseTime < 500 ? 'text-yellow-400' : 'text-red-400'
    },
    { 
      label: 'Model Version', 
      value: modelVersion, 
      icon: <FiCpu />,
      status: 'good',
      color: 'text-blue-400'
    },
    { 
      label: 'Uptime', 
      value: uptime, 
      icon: <FiClock />,
      status: 'good',
      color: 'text-purple-400'
    },
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'good':
        return <span className="flex items-center gap-1 text-emerald-400"><FiCheck size={12} /> OK</span>;
      case 'warning':
        return <span className="flex items-center gap-1 text-yellow-400"><FiAlertCircle size={12} /> Warning</span>;
      case 'error':
        return <span className="flex items-center gap-1 text-red-400"><FiX size={12} /> Error</span>;
      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl overflow-hidden"
      style={{
        backgroundColor: darkMode ? 'rgba(26, 41, 34, 0.8)' : 'rgba(255, 255, 255, 0.95)',
        border: `1px solid ${darkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(0, 0, 0, 0.08)'}`,
        backdropFilter: 'blur(12px)',
        boxShadow: darkMode ? '0 8px 32px rgba(0, 0, 0, 0.4)' : '0 8px 32px rgba(0, 0, 0, 0.08)',
      }}
    >
      {/* Header */}
      <div 
        className="px-6 py-4 flex items-center justify-between"
        style={{ borderBottom: `1px solid ${darkMode ? 'rgba(34, 197, 94, 0.15)' : 'rgba(0, 0, 0, 0.08)'}` }}
      >
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className={`w-3 h-3 rounded-full ${getStatusColor()}`}
          />
          <h3 
            className="font-bold text-lg flex items-center gap-2"
            style={{ color: darkMode ? '#fff' : '#111' }}
          >
            <FiActivity className="text-emerald-400" />
            System Health Panel
          </h3>
        </div>
        
        <div className="flex items-center gap-2">
          {isLoading ? (
            <FiRefreshCw className="animate-spin text-emerald-400" size={16} />
          ) : (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs"
              style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}
            >
              Live
            </motion.span>
          )}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {metrics.map((metric, idx) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="p-4 rounded-xl"
              style={{ 
                backgroundColor: darkMode ? 'rgba(10, 15, 13, 0.6)' : 'rgba(248, 250, 252, 0.8)',
                border: `1px solid ${darkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(0, 0, 0, 0.04)'}`
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className={metric.color}>{metric.icon}</span>
                <span 
                  className="text-xs font-medium"
                  style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}
                >
                  {metric.label}
                </span>
              </div>
              <div 
                className="text-lg font-bold"
                style={{ color: darkMode ? '#fff' : '#111' }}
              >
                {metric.value}
              </div>
              {metric.subValue && (
                <div 
                  className="text-xs mt-1"
                  style={{ color: darkMode ? '#4b5563' : '#6b7280' }}
                >
                  {metric.subValue}
                </div>
              )}
              <div className="mt-2">
                {getStatusBadge(metric.status)}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Status Bar */}
        <div 
          className="mt-6 p-4 rounded-xl flex items-center justify-between"
          style={{ 
            backgroundColor: darkMode ? 'rgba(10, 15, 13, 0.6)' : 'rgba(248, 250, 252, 0.8)',
            border: `1px solid ${darkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(0, 0, 0, 0.04)'}`
          }}
        >
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <motion.span
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className={`w-2 h-2 rounded-full ${getStatusColor()}`}
              />
              <span className="text-sm font-medium" style={{ color: darkMode ? '#d1d5db' : '#374151' }}>
                🟢 API: {apiAvailable ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            <div className="w-px h-4" style={{ backgroundColor: darkMode ? '#374151' : '#e5e7eb' }} />
            <div className="flex items-center gap-2">
              <span className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                ⚡ Response: {avgResponseTime}ms
              </span>
            </div>
            <div className="w-px h-4" style={{ backgroundColor: darkMode ? '#374151' : '#e5e7eb' }} />
            <div className="flex items-center gap-2">
              <span className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                🧠 Model: {modelVersion}
              </span>
            </div>
          </div>
          
          <div 
            className="text-xs"
            style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}
          >
            Last updated: {lastUpdate.toLocaleTimeString()}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SystemHealthPanel;
