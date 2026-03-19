import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiMail, FiUser, FiSend } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';

const Contact = () => {
  const { darkMode } = useTheme();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const response = await fetch('http://localhost:8005/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (response.ok) {
        setIsSubmitted(true);
        setTimeout(() => setIsSubmitted(false), 3000);
        setFormData({ name: '', email: '', message: '' });
      } else {
        setError('Failed to send message. Please try again.');
      }
    } catch (err) {
      setError('Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = "w-full px-4 py-3 rounded-lg border transition-all duration-300 focus:outline-none focus:border-eco-green-500 focus:ring-2 focus:ring-eco-green-500/20";
  
  return (
    <section id="contact" className="section-padding" style={{ backgroundColor: darkMode ? '#111916' : '#f9fafb' }}>
      <div className="max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          whileInView={{ opacity: 1, y: 0 }} 
          viewport={{ once: true }} 
          className="text-center mb-16"
        >
          <h2 className="section-title" style={{ color: darkMode ? '#fff' : '#111' }}>
            Get In <span className="text-eco-green-400">Touch</span>
          </h2>
          <p className="section-subtitle mx-auto" style={{ color: darkMode ? '#9ca3af' : '#4b5563' }}>
            Have questions or want to collaborate? We'd love to hear from you.
          </p>
        </motion.div>

        <div className="max-w-2xl mx-auto">
          <motion.form
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: darkMode ? '#d1d5db' : '#4b5563' }}>
                  Name
                </label>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }} />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={inputClass}
                    style={{ 
                      backgroundColor: darkMode ? '#1a2922' : '#ffffff',
                      borderColor: darkMode ? '#243a31' : '#e5e7eb',
                      color: darkMode ? '#fff' : '#111'
                    }}
                    placeholder="Your name"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: darkMode ? '#d1d5db' : '#4b5563' }}>
                  Email
                </label>
                <div className="relative">
                  <FiMail className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }} />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={inputClass}
                    style={{ 
                      backgroundColor: darkMode ? '#1a2922' : '#ffffff',
                      borderColor: darkMode ? '#243a31' : '#e5e7eb',
                      color: darkMode ? '#fff' : '#111'
                    }}
                    placeholder="your.email@example.com"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: darkMode ? '#d1d5db' : '#4b5563' }}>
                Message
              </label>
              <div className="relative">
                <FiMail className="absolute left-4 top-4" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }} />
                <textarea
                  required
                  rows="5"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className={inputClass}
                  style={{ 
                    backgroundColor: darkMode ? '#1a2922' : '#ffffff',
                    borderColor: darkMode ? '#243a31' : '#e5e7eb',
                    color: darkMode ? '#fff' : '#111'
                  }}
                  placeholder="Your message..."
                />
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={{ scale: isLoading ? 1 : 1.02 }}
              whileTap={{ scale: isLoading ? 1 : 0.98 }}
              className="w-full btn-primary flex items-center justify-center gap-2"
            >
              {isLoading ? 'Sending...' : isSubmitted ? 'Message Sent!' : (
                <>
                  Send Message <FiSend />
                </>
              )}
            </motion.button>
            {error && (
              <p className="text-red-500 text-center text-sm">{error}</p>
            )}
          </motion.form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
