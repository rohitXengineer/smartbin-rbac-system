import { motion } from 'framer-motion';
import { FiCode, FiZap, FiBox, FiTarget, FiEye, FiActivity } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';

const technologies = [
  { name: 'Python', Icon: FiCode },
  { name: 'FastAPI', Icon: FiZap },
  { name: 'React', Icon: FiBox },
  { name: 'YOLO', Icon: FiTarget },
  { name: 'OpenCV', Icon: FiEye },
  { name: 'PyTorch', Icon: FiActivity },
];

const Technologies = () => {
  const { darkMode } = useTheme();

  return (
    <section className="py-16" style={{ backgroundColor: darkMode ? '#0a0f0d' : '#ffffff' }}>
      <div className="max-w-4xl mx-auto px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          whileInView={{ opacity: 1, y: 0 }} 
          viewport={{ once: true }} 
          className="text-center mb-10"
        >
          <h2 className="text-2xl md:text-3xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
            Technologies
          </h2>
        </motion.div>

        {/* Icons only */}
        <div className="flex flex-wrap justify-center gap-4 md:gap-8">
          {technologies.map((tech, index) => (
            <motion.div
              key={tech.name}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.1 }}
              className="flex flex-col items-center cursor-pointer"
            >
              <div 
                className="w-14 h-14 md:w-16 md:h-16 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: darkMode ? '#1a2922' : '#f3f4f6' }}
              >
                <tech.Icon className="w-6 h-6 md:w-7 md:h-7 text-eco-green-400" />
              </div>
              <span className="text-xs mt-2" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                {tech.name}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Technologies;
