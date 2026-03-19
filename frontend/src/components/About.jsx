import { motion } from 'framer-motion';
import { FiAlertTriangle, FiTrendingUp, FiZap } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';

const About = () => {
  const { darkMode } = useTheme();

  const cards = [
    {
      icon: <FiAlertTriangle />,
      title: 'Problem',
      desc: 'Poor waste segregation leads to only 30% of waste being recycled.',
      color: '#ef4444',
    },
    {
      icon: <FiZap />,
      title: 'Solution',
      desc: 'AI-powered detection classifies waste instantly for proper sorting.',
      color: '#22c55e',
    },
    {
      icon: <FiTrendingUp />,
      title: 'Impact',
      desc: '80% of waste can be recycled when properly sorted.',
      color: '#3b82f6',
    },
  ];

  return (
    <section id="about" className="py-20" style={{ backgroundColor: darkMode ? '#0a0f0d' : '#ffffff' }}>
      <div className="max-w-6xl mx-auto px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          whileInView={{ opacity: 1, y: 0 }} 
          viewport={{ once: true }} 
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: darkMode ? '#fff' : '#111' }}>
            About SmartBin AI
          </h2>
        </motion.div>

        {/* 3 Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {cards.map((card, index) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -4, scale: 1.02 }}
              className="rounded-2xl p-6 cursor-pointer"
              style={{ 
                backgroundColor: darkMode ? '#1a2922' : '#f9fafb',
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
              }}
            >
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                style={{ backgroundColor: card.color + '20', color: card.color }}
              >
                <span className="text-xl">{card.icon}</span>
              </div>
              <h3 className="text-lg font-bold mb-2" style={{ color: darkMode ? '#fff' : '#111' }}>
                {card.title}
              </h3>
              <p className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                {card.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default About;
