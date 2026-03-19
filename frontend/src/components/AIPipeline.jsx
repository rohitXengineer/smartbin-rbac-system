import { motion } from 'framer-motion';
import { FiImage, FiSliders, FiCpu, FiFilter, FiCheckCircle } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';

const AIPipeline = () => {
  const { darkMode } = useTheme();

  const steps = [
    {
      icon: <FiImage />,
      title: 'Image',
      desc: 'Upload',
      color: '#3b82f6',
    },
    {
      icon: <FiSliders />,
      title: 'Preprocess',
      desc: 'Resize',
      color: '#f59e0b',
    },
    {
      icon: <FiCpu />,
      title: 'Model',
      desc: 'AI v1.2',
      color: '#8b5cf6',
    },
    {
      icon: <FiFilter />,
      title: 'Classify',
      desc: '7 types',
      color: '#06b6d4',
    },
    {
      icon: <FiCheckCircle />,
      title: 'Result',
      desc: 'Output',
      color: '#22c55e',
    },
  ];

  return (
    <section className="section-padding" style={{ backgroundColor: darkMode ? '#0a0f0d' : '#ffffff' }}>
      <div className="max-w-5xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          whileInView={{ opacity: 1, y: 0 }} 
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: darkMode ? '#fff' : '#111' }}>
            🧠 AI Pipeline
          </h2>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: darkMode ? '#9ca3af' : '#4b5563' }}>
            Image → Preprocess → Model → Classification → Result
          </p>
        </motion.div>

        {/* Pipeline Flow */}
        <div className="relative">
          {/* Connection Lines - Desktop */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-1 -translate-y-1/2" style={{ 
            background: `linear-gradient(90deg, ${steps.map(s => s.color).join(', ')})`,
            opacity: 0.2
          }} />

          <div className="grid lg:grid-cols-5 gap-4">
            {steps.map((step, idx) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="relative"
              >
                <div 
                  className="rounded-2xl p-6 text-center h-full"
                  style={{ 
                    backgroundColor: darkMode ? 'rgba(17, 25, 22, 0.8)' : 'rgba(255, 255, 255, 0.95)',
                    border: `1px solid ${step.color}40`,
                    boxShadow: `0 0 30px ${step.color}10`
                  }}
                >
                  {/* Step Number */}
                  <div 
                    className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white"
                    style={{ backgroundColor: step.color }}
                  >
                    {idx + 1}
                  </div>

                  {/* Icon */}
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center"
                    style={{ 
                      backgroundColor: `${step.color}20`,
                      color: step.color
                    }}
                  >
                    <span className="text-2xl">{step.icon}</span>
                  </motion.div>

                  {/* Title */}
                  <h3 className="font-semibold mb-2" style={{ color: darkMode ? '#fff' : '#111' }}>
                    {step.title}
                  </h3>

                  {/* Description */}
                  <p className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                    {step.desc}
                  </p>

                  {/* Arrow for mobile */}
                  {idx < steps.length - 1 && (
                    <div className="lg:hidden flex items-center justify-center mt-4">
                      <span style={{ color: step.color }}>↓</span>
                    </div>
                  )}
                </div>

                {/* Arrow for desktop */}
                {idx < steps.length - 1 && (
                  <div className="hidden lg:flex absolute top-1/2 -right-2 -translate-y-1/2 z-10">
                    <motion.div
                      animate={{ x: [0, 5, 0] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className="w-8 h-8 rounded-full flex items-center justify-center"
                      style={{ 
                        backgroundColor: darkMode ? '#1a2922' : '#fff',
                        border: `1px solid ${step.color}40`,
                        color: step.color
                      }}
                    >
                      →
                    </motion.div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Tech Stack Badges */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-12 flex flex-wrap justify-center gap-3"
        >
          {['Python', 'PyTorch', 'FastAPI', 'OpenCV', 'React', 'Tailwind CSS'].map((tech, idx) => (
            <span
              key={tech}
              className="px-4 py-2 rounded-full text-sm font-medium"
              style={{ 
                backgroundColor: darkMode ? 'rgba(34, 197, 94, 0.1)' : '#ecfdf5',
                color: '#22c55e',
                border: '1px solid rgba(34, 197, 94, 0.3)'
              }}
            >
              {tech}
            </span>
          ))}
        </motion.div>

        {/* Timing Info */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-8 text-center"
        >
          <p className="text-sm" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}>
            ⚡ End-to-end latency: ~112ms | 📊 Model size: 12MB | 🎯 Accuracy: 95%+
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default AIPipeline;
