import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const Stats = () => {
  const { darkMode } = useTheme();

  const stats = [
    { number: '6 classes', label: 'Mode', icon: '🎯' },
    { number: '5+', label: 'Waste Types', icon: '♻️' },
    { number: '<1s', label: 'Detection Time', icon: '⚡' },
  ];

  return (
    <section className="py-16" style={{ backgroundColor: darkMode ? '#0a0f0d' : '#ffffff' }}>
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-3 gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.02, y: -4 }}
              className="rounded-2xl p-6 text-center cursor-pointer"
              style={{ 
                backgroundColor: darkMode ? '#1a2922' : '#f9fafb',
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
              }}
            >
              <div className="text-3xl mb-2">{stat.icon}</div>
              <div className="text-3xl md:text-4xl font-bold" style={{ color: '#22c55e' }}>
                {stat.number}
              </div>
              <div className="text-sm mt-1" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;
