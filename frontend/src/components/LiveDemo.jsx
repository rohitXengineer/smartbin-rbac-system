import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUpload, FiZap, FiCheckCircle, FiX, FiRefreshCw, FiImage } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import axios from 'axios';
import { compressImage, needsCompression } from '../utils/imageUtils';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8008';

const wasteColors = {
  Plastic: { bg: 'from-blue-400 to-blue-600', text: 'text-blue-400' },
  Paper: { bg: 'from-amber-400 to-amber-600', text: 'text-amber-400' },
  Glass: { bg: 'from-emerald-400 to-emerald-600', text: 'text-emerald-400' },
  Metal: { bg: 'from-slate-400 to-slate-600', text: 'text-slate-400' },
  Organic: { bg: 'from-green-400 to-green-600', text: 'text-green-400' },
  Cardboard: { bg: 'from-orange-400 to-orange-600', text: 'text-orange-400' },
  Trash: { bg: 'from-red-400 to-red-600', text: 'text-red-400' },
};

const wasteEmojis = {
  Plastic: '🧴',
  Paper: '📄',
  Glass: '🫙',
  Metal: '🥫',
  Organic: '🍎',
  Cardboard: '📦',
  Trash: '🗑️',
};

const LiveDemo = () => {
  const { darkMode } = useTheme();
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [processingStep, setProcessingStep] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setResult(null);
      setError('');
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setResult(null);
      setError('');
    }
  };

  // Sample images for quick testing
  const SAMPLE_IMAGES = [
    { id: 1, name: 'Plastic', emoji: '🧴' },
    { id: 2, name: 'Paper', emoji: '📄' },
    { id: 3, name: 'Glass', emoji: '🫙' },
  ];

  const handleSampleImage = (sample) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#22c55e"/><text x="50%" y="50%" text-anchor="middle" fill="white" font-size="40">${sample.emoji}</text></svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const file = new File([blob], `${sample.name.toLowerCase()}.svg`, { type: 'image/svg+xml' });
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
      setImage(file);
      setResult(null);
      setError('');
    };
    reader.readAsDataURL(blob);
  };

  const handleDetect = async () => {
    if (!image) return;

    setLoading(true);
    setError('');
    setProcessingStep('uploading');

    // Compress image if needed
    let imageToSend = image;
    if (needsCompression(image)) {
      setProcessingStep('compressing');
      imageToSend = await compressImage(image, 800, 0.7);
    }

    const formData = new FormData();
    formData.append('file', imageToSend);

    try {
      setProcessingStep('processing');
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 500));

      setProcessingStep('classifying');
      // Simulate classification delay
      await new Promise(resolve => setTimeout(resolve, 500));

      const response = await axios.post(`${API_BASE}/api/detect/with-info`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setProcessingStep(`uploading-${progress}`);
        }
      });

      if (response.data && response.data.data) {
        setResult(response.data.data);
      } else {
        setError('Unable to detect waste. Try a clearer image.');
      }
    } catch (err) {
      setError('Detection failed. Please try again.');
    } finally {
      setLoading(false);
      setProcessingStep('');
    }
  };

  const reset = () => {
    setImage(null);
    setImagePreview(null);
    setResult(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getWasteColor = (wasteType) => {
    return wasteColors[wasteType] || wasteColors.Trash;
  };

  return (
    <section className="section-padding" style={{ backgroundColor: darkMode ? '#0a0f0d' : '#ffffff' }}>
      <div className="max-w-4xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          whileInView={{ opacity: 1, y: 0 }} 
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: darkMode ? '#fff' : '#111' }}>
            ⚡ Try It <span className="text-emerald-400">Live Demo</span>
          </h2>
          <p className="text-lg" style={{ color: darkMode ? '#9ca3af' : '#4b5563' }}>
            Upload an image and see AI identify waste instantly - no signup required!
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-3xl overflow-hidden"
          style={{ 
            backgroundColor: darkMode ? 'rgba(17, 25, 22, 0.8)' : 'rgba(255, 255, 255, 0.95)',
            border: `1px solid ${darkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(0, 0, 0, 0.08)'}`,
          }}
        >
          {/* Upload Area - Drag & Drop */}
          {!result && !loading && (
            <div 
              className="p-8 text-center cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              style={{ 
                background: isDragging
                  ? (darkMode ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.1)')
                  : darkMode 
                    ? 'linear-gradient(135deg, rgba(34, 197, 94, 0.05), rgba(16, 185, 129, 0.05))' 
                    : 'linear-gradient(135deg, #f0fdf4, #ecfdf5)',
                border: isDragging ? '2px dashed #22c55e' : 'none',
                transition: 'all 0.3s ease',
              }}
            >
              {imagePreview ? (
                <div className="relative inline-block">
                  <img 
                    src={imagePreview} 
                    alt="Preview" 
                    className="max-h-64 rounded-xl object-contain"
                  />
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      reset();
                    }}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500 flex items-center justify-center"
                  >
                    <FiX className="text-white" size={16} />
                  </motion.button>
                </div>
              ) : (
                <div className="py-12">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <FiUpload className="w-10 h-10 text-emerald-400" />
                  </div>
                  <p className="text-lg font-medium mb-2" style={{ color: darkMode ? '#fff' : '#111' }}>
                    {isDragging ? '✨ Drop to Analyze!' : 'Drop an image here or click to upload'}
                  </p>
                  <p className="text-sm" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}>
                    Supports JPG, PNG, WEBP
                  </p>
                </div>
              )}
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          )}

          {/* Sample Images - Show when no image and no result */}
          {!imagePreview && !result && !loading && (
            <div className="px-8 pb-8">
              <p className="text-sm mb-4 text-center" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                or try with a sample image
              </p>
              <div className="flex justify-center gap-3">
                {SAMPLE_IMAGES.map((sample) => (
                  <motion.button
                    key={sample.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSampleImage(sample)}
                    className="px-4 py-2 rounded-xl font-medium text-sm flex items-center gap-2"
                    style={{ 
                      backgroundColor: darkMode ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.1)',
                      color: darkMode ? '#22c55e' : '#16a34a'
                    }}
                  >
                    <FiZap className="w-4 h-4" />
                    {sample.emoji} {sample.name}
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="p-16 text-center">
              {/* Step Progress */}
              <div className="flex justify-center gap-2 mb-8">
                {['uploading', 'processing', 'classifying'].map((step, idx) => (
                  <div key={step} className="flex items-center">
                    <div className="flex flex-col items-center">
                      <motion.div
                        animate={{ 
                          scale: processingStep === step ? 1.2 : 1,
                          backgroundColor: processingStep === step ? '#22c55e' : (processingStep && ['uploading', 'processing', 'classifying'].indexOf(processingStep) > idx ? '#22c55e' : (darkMode ? '#374151' : '#e5e7eb'))
                        }}
                        className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
                        style={{ 
                          border: processingStep === step ? 'none' : `2px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
                          color: processingStep === step ? '#fff' : (darkMode ? '#9ca3af' : '#6b7280')
                        }}
                      >
                        {processingStep && ['uploading', 'processing', 'classifying'].indexOf(processingStep) > idx ? '✓' : idx + 1}
                      </motion.div>
                      <span className="text-xs mt-2 capitalize" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}>
                        {step === 'uploading' ? '📤 Upload' : step === 'processing' ? '⚙️ Process' : '🔍 Classify'}
                      </span>
                    </div>
                    {idx < 2 && (
                      <div 
                        className="w-8 h-0.5 mx-1"
                        style={{ 
                          backgroundColor: processingStep && ['uploading', 'processing', 'classifying'].indexOf(processingStep) > idx ? '#22c55e' : (darkMode ? '#374151' : '#e5e7eb')
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>

              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1 }}
                className="w-12 h-12 mx-auto mb-4 rounded-full border-4 border-emerald-500 border-t-transparent"
              />
              <p className="text-lg font-medium" style={{ color: darkMode ? '#fff' : '#111' }}>
                {processingStep === 'uploading' && '📤 Uploading image...'}
                {processingStep === 'processing' && '⚙️ Processing image...'}
                {processingStep === 'classifying' && '🔍 Classifying waste...'}
              </p>
              <p className="text-sm mt-2" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}>
                Please wait...
              </p>
            </div>
          )}

          {/* Result */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-8"
              >
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  {/* Image */}
                  <div className="relative">
                    <img 
                      src={imagePreview} 
                      alt="Result" 
                      className="rounded-xl w-full object-contain max-h-64"
                      style={{ backgroundColor: darkMode ? '#0a0f0d' : '#f3f4f6' }}
                    />
                    <div 
                      className="absolute inset-0 rounded-xl pointer-events-none"
                      style={{ 
                        boxShadow: 'inset 0 0 30px rgba(34, 197, 94, 0.2)' 
                      }} 
                    />
                  </div>

                  {/* Result Info */}
                  <div className="text-center md:text-left">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', delay: 0.2 }}
                      className={`inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br ${getWasteColor(result.waste_type).bg} mb-4 shadow-lg`}
                    >
                      <span className="text-4xl">{wasteEmojis[result.waste_type] || '🗑️'}</span>
                    </motion.div>
                    
                    <h3 className="text-2xl font-bold mb-2" style={{ color: darkMode ? '#fff' : '#111' }}>
                      {result.waste_type}
                    </h3>
                    
                    <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
                      <span 
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getWasteColor(result.waste_type).text}`}
                        style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
                      >
                        {Math.round(result.confidence * 100)}% confidence
                      </span>
                    </div>

                    {result.waste_info && (
                      <p className="text-sm mb-4" style={{ color: darkMode ? '#9ca3af' : '#4b5563' }}>
                        {result.waste_info.disposal}
                      </p>
                    )}

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={reset}
                      className="px-6 py-2 rounded-xl font-medium inline-flex items-center gap-2"
                      style={{ 
                        backgroundColor: darkMode ? '#1a2922' : '#ecfdf5',
                        color: '#22c55e',
                        border: '1px solid #22c55e'
                      }}
                    >
                      <FiRefreshCw size={16} />
                      Try Another
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error */}
          {error && (
            <div className="p-6 text-center">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-red-500/20 flex items-center justify-center">
                <FiX className="w-6 h-6 text-red-400" />
              </div>
              <p className="text-red-400 mb-3">{error}</p>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={reset}
                className="px-4 py-2 rounded-lg font-medium"
                style={{ backgroundColor: '#ef4444', color: '#fff' }}
              >
                Try Again
              </motion.button>
            </div>
          )}

          {/* Detect Button */}
          {imagePreview && !result && !loading && (
            <div className="p-6 border-t text-center" style={{ borderColor: darkMode ? '#243a31' : '#e5e7eb' }}>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleDetect}
                className="px-8 py-3 rounded-xl font-semibold inline-flex items-center gap-2"
                style={{ 
                  background: 'linear-gradient(135deg, #22c55e, #14b8a6)',
                  color: '#fff',
                  boxShadow: '0 4px 20px rgba(34, 197, 94, 0.4)'
                }}
              >
                <FiZap size={20} />
                Detect Waste
              </motion.button>
            </div>
          )}
        </motion.div>

        <p className="text-center mt-6 text-sm" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}>
          Powered by WasteNet AI v1.2 • ~112ms response time
        </p>
      </div>
    </section>
  );
};

export default LiveDemo;
