import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiZap } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { useState, useEffect } from 'react';

const Hero = () => {
  const { darkMode } = useTheme();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 20 - 10,
        y: (e.clientY / window.innerHeight) * 20 - 10
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const bgGradient = darkMode 
    ? 'linear-gradient(to bottom right, #0a0f0d, #111916, #0a0f0d)'
    : 'linear-gradient(to bottom right, #f9fafb, #f3f4f6, #f9fafb)';

  return (
    <section className="relative min-h-[75vh] flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div 
        className="absolute inset-0"
        style={{ background: bgGradient }}
      >
        {/* Animated Grid Pattern */}
        <div 
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: darkMode 
              ? 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)'
              : 'radial-gradient(circle at 1px 1px, rgba(0,0,0,0.1) 1px, transparent 0)',
            backgroundSize: '40px 40px'
          }}
        />
        
        {/* Subtle animated blur blobs */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div 
            animate={{ 
              scale: [1, 1.15, 1], 
              opacity: [0.15, 0.25, 0.15],
              x: [0, mousePosition.x * 2, 0],
              y: [0, mousePosition.y * 2, 0]
            }}
            transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut' }}
            className="absolute top-10 left-10 w-72 h-72 bg-emerald-400 rounded-full blur-[120px]" 
          />
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1], 
              opacity: [0.1, 0.2, 0.1],
              x: [0, -mousePosition.x * 2, 0],
              y: [0, -mousePosition.y * 2, 0]
            }}
            transition={{ repeat: Infinity, duration: 10, ease: 'easeInOut', delay: 2 }}
            className="absolute bottom-10 right-10 w-96 h-96 bg-teal-500 rounded-full blur-[140px]" 
          />
          <motion.div 
            animate={{ 
              scale: [1, 1.3, 1], 
              opacity: [0.08, 0.15, 0.08]
            }}
            transition={{ repeat: Infinity, duration: 12, ease: 'easeInOut', delay: 4 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500 rounded-full blur-[100px]" 
          />
        </div>
        
        {/* Floating Icons */}
        <motion.div
          animate={{ y: [0, -15, 0], rotate: [0, 5, 0] }}
          transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
          className="absolute top-20 left-[15%] text-4xl"
        >
          🧴
        </motion.div>
        <motion.div
          animate={{ y: [0, -20, 0], rotate: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut', delay: 1 }}
          className="absolute top-32 right-[20%] text-3xl"
        >
          📦
        </motion.div>
        <motion.div
          animate={{ y: [0, -12, 0], rotate: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut', delay: 0.5 }}
          className="absolute bottom-32 left-[25%] text-3xl"
        >
          🫙
        </motion.div>
        <motion.div
          animate={{ y: [0, -18, 0], rotate: [0, -5, 0] }}
          transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut', delay: 1.5 }}
          className="absolute bottom-40 right-[15%] text-4xl"
        >
          📄
        </motion.div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 text-center py-16">
        <motion.div 
          initial={{ opacity: 0, y: 30 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.8 }}
        >
          {/* Badge */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }} 
            transition={{ delay: 0.2 }} 
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-eco-green-500/10 border border-eco-green-500/30 mb-8"
          >
            <FiZap className="text-eco-green-400" />
            <span className="text-eco-green-400 text-sm font-medium">AI-Powered</span>
          </motion.div>

          {/* Title - Large and Bold */}
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6"
            style={{ color: darkMode ? '#fff' : '#111' }}
          >
            Smart Waste
            <br />
            <span className="text-gradient">Segregation System</span>
          </motion.h1>

          {/* Short Tagline - Max 10 words */}
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-lg md:text-xl max-w-xl mx-auto mb-10"
            style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}
          >
            AI-powered waste detection for smarter recycling in seconds.
          </motion.p>

          {/* Two Buttons - Clear and Visible */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/detect">
              <motion.button 
                whileHover={{ scale: 1.05, boxShadow: '0 10px 30px rgba(34, 197, 94, 0.4)' }} 
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 rounded-xl bg-gradient-to-r from-eco-green-500 to-eco-green-600 text-white font-semibold text-lg shadow-lg transition-all animate-pulse"
              >
                Try Detection
              </motion.button>
            </Link>
            
            <a href="#/" onClick={e=>{e.preventDefault();document.getElementById('about')?.scrollIntoView({behavior:'smooth'})}}>
              <motion.button 
                whileHover={{ scale: 1.05, backgroundColor: 'rgba(34, 197, 94, 0.1)' }} 
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 rounded-xl border-2 border-eco-green-500 text-eco-green-500 font-semibold text-lg transition-all flex items-center gap-2"
              >
                Learn More
                <FiArrowRight />
              </motion.button>
            </a>
          </motion.div>

          {/* Trust Badge */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex items-center justify-center gap-6 mt-6 text-sm"
            style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}
          >
            <span className="flex items-center gap-1">
              <span className="text-emerald-400">✔</span> No signup required
            </span>
            <span className="flex items-center gap-1">
              <span className="text-emerald-400">⚡</span> &lt;1s response
            </span>
            <span className="flex items-center gap-1">
              <span className="text-emerald-400">🎯</span> Six waste categories
            </span>
          </motion.div>

          {/* Stats Row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex items-center justify-center gap-8 mt-10"
          >
            {[
              { icon: '♻️', value: '80%', label: 'Recycling Rate' },
              { icon: '🌍', value: '50K+', label: 'Items Classified' },
              { icon: '⚡', value: '&lt;280ms', label: 'Avg Response' },
              { icon: '🎯', value: '6 classes', label: 'Mode' }
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div className="text-xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>{stat.value}</div>
                <div className="text-xs" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>{stat.label}</div>
              </div>
            ))}
          </motion.div>

          {/* AI Preview Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8 }}
            className="hidden lg:flex flex-col items-center gap-2 ml-8"
          >
            <div 
              className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-emerald-500/30 shadow-lg"
              style={{ backgroundColor: '#22c55e' }}
            >
              <div className="w-full h-full flex items-center justify-center text-4xl">
                🧴
              </div>
            </div>
            <div className="text-center">
              <span className="text-sm font-medium text-emerald-400">Plastic</span>
              <span className="text-xs text-emerald-400/70"> ♻️</span>
            </div>
            <div className="text-xs font-medium" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
              92% confidence
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-6 h-10 border-2 border-eco-green-500/50 rounded-full flex justify-center pt-2"
        >
          <div className="w-1 h-2 bg-eco-green-400 rounded-full" />
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Hero;
