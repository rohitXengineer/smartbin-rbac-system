import { motion } from 'framer-motion';
import { FiUpload, FiImage, FiCpu, FiCheckCircle } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';

const HowItWorks = () => {
  const { darkMode } = useTheme();

  const steps = [
    { Icon: FiUpload, title: 'Upload', desc: 'Add image' },
    { Icon: FiImage, title: 'Process', desc: 'Preprocess' },
    { Icon: FiCpu, title: 'Detect', desc: 'AI analyze' },
    { Icon: FiCheckCircle, title: 'Result', desc: 'Get type' },
  ];

  return (
    <section className="py-16" style={{ backgroundColor: darkMode ? '#0a0f0d' : '#f9fafb' }}>
      <div className="max-w-5xl mx-auto px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          whileInView={{ opacity: 1, y: 0 }} 
          viewport={{ once: true }} 
          className="text-center mb-10"
        >
          <h2 className="text-2xl md:text-3xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
            How It Works
          </h2>
        </motion.div>

        <div className="grid grid-cols-4 gap-4">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="text-center"
            >
              <div 
                className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-3"
                style={{ backgroundColor: darkMode ? '#1a2922' : '#ffffff' }}
              >
                <step.Icon className="w-7 h-7 text-eco-green-400" />
              </div>
              <h3 className="font-semibold" style={{ color: darkMode ? '#fff' : '#111' }}>
                {step.title}
              </h3>
              <p className="text-xs" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                {step.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
