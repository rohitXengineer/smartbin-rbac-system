import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUpload, FiCamera, FiRefreshCw, FiCheckCircle, FiAlertCircle, FiX, FiShare2, FiZap, FiDownload } from 'react-icons/fi';
import axios from 'axios';
import { useTheme } from '../context/ThemeContext';
import { ToastContainer, useToast } from './Toast';
import { compressImage, needsCompression, getImageSize } from '../utils/imageUtils';
import { getWasteInfo } from '../data/wasteInfo';
import { useScanHistory } from '../hooks/useScanHistory';

const Detection = () => {
  const { darkMode } = useTheme();
  const { toasts, addToast, removeToast } = useToast();
  const { addToHistory } = useScanHistory();
  
  // Impact Calculator - estimated weight per waste type (in kg)
  const WASTE_WEIGHTS = {
    Plastic: 0.15,
    Paper: 0.12,
    Cardboard: 0.25,
    Glass: 0.35,
    Metal: 0.28,
    Organic: 0.2,
    Trash: 0.18
  };
  
  const calculateImpact = (wasteType) => {
    return WASTE_WEIGHTS[wasteType] || 0.15;
  };
  
  const [totalImpact, setTotalImpact] = useState(() => {
    const saved = window.demoStore.getItem('smartbin_total_impact');
    return saved ? parseFloat(saved) : 0;
  });
  const [showImpact, setShowImpact] = useState(false);
  const [lastImpact, setLastImpact] = useState(0);
  const [processingStep, setProcessingStep] = useState(''); // For sync processing UI
  const [elapsedTime, setElapsedTime] = useState(0); // Timer for processing
  
  // Save impact to window.demoStore
  useEffect(() => {
    window.demoStore.setItem('smartbin_total_impact', totalImpact.toString());
  }, [totalImpact]);
  
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [useCamera, setUseCamera] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const videoRef = useRef(null);
  const fileInputRef = useRef(null);
  const streamRef = useRef(null);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setUseCamera(false);
  };

  const startCamera = async () => {
    try {
      // Stop any existing stream first
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      
      // First try with environment camera (back camera on mobile)
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          } 
        });
      } catch (e) {
        // Fallback to any available camera
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: true,
          audio: false
        });
      }
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        // Wait for video to be ready
        await videoRef.current.play();
        streamRef.current = stream;
        setUseCamera(true);
        setError('');
      }
    } catch (err) {
      console.error('Camera error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Camera access denied. Please allow camera permissions in your browser settings.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError('No camera found. Please connect a camera and try again.');
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        setError('Camera is in use by another application. Please close other apps using the camera.');
      } else if (err.name === 'OverconstrainedError') {
        setError('Camera does not support the requested settings. Trying with default settings...');
        // Try with minimal constraints
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            await videoRef.current.play();
            streamRef.current = stream;
            setUseCamera(true);
            setError('');
          }
        } catch (e) {
          setError('Unable to access camera with any available settings.');
        }
      } else {
        setError('Unable to access camera. Please check if your device has a camera.');
      }
    }
  };

  const captureImage = async () => {
    try {
      if (!videoRef.current) {
        setError('Video element not found.');
        return;
      }
      
      const video = videoRef.current;
      
      // Wait for video to be fully loaded
      if (video.readyState < 2) {
        setError('Video not ready. Please wait a moment.');
        return;
      }
      
      let videoWidth = video.videoWidth || video.offsetWidth;
      let videoHeight = video.videoHeight || video.offsetHeight;
      
      if (!videoWidth || !videoHeight) {
        // Use a default size if video dimensions are not available
        videoWidth = 640;
        videoHeight = 480;
      }
      
      const canvas = document.createElement('canvas');
      canvas.width = videoWidth;
      canvas.height = videoHeight;
      const ctx = canvas.getContext('2d');
      
      // Draw the current video frame
      ctx.drawImage(video, 0, 0, videoWidth, videoHeight);
      
      // Convert to blob
      const blob = await new Promise((resolve) => {
        canvas.toBlob(resolve, 'image/jpeg', 0.9);
      });
      
      if (!blob) {
        setError('Failed to capture image. Please try again.');
        return;
      }
      
      // Create file from blob
      const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' });
      const dataUrl = canvas.toDataURL('image/jpeg');
      
      setImage(file);
      setImagePreview(dataUrl);
      stopCameraStream();
      
    } catch (err) {
      console.error('Capture error:', err);
      setError('Failed to capture image: ' + err.message);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
      setResult(null);
    }
  };

  // Sample images for quick testing - recruiters can try instantly
  const SAMPLE_IMAGES = [
    {
      id: 1,
      name: 'Plastic Bottle',
      wasteType: 'Plastic',
      dataUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjMwMCIgeD0iMTAwIiB5PSI1MCIgcng9IjIwIiByeT0iMTAiIGZpbGw9IiM0NTUyNTkiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSIyIi8+PHJlY3Qgd2lkdGg9IjE1MCIgaGVpZ2h0PSIyMDAiIHg9IjEzMCIgeT0iMTAwIiByeT0iMTAiIGZpbGw9IiM0NTUyNTkiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSIyIi8+PGxpbmUgeDE9IjEwMCIgeTE9IjgwIiB4Mj0iMzAwIiB5Mj0iODAiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSIyIi8+PGxpbmUgeDE9IjEwMCIgeTE9IjEyMCIgeDI9IjMwMCIgeTI9IjEyMCIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjIiLz48L3N2Zz4='
    },
    {
      id: 2,
      name: 'Cardboard Box',
      wasteType: 'Cardboard',
      dataUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgeD0iMTAwIiB5PSIxNTAiIGZpbGw9IiNjOTk5OWIiIHN0cm9rZT0iIzY2NiIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBvbHlnb24gcG9pbnRzPSIxMDAsMTUwIDEwMCwxMDAgMzAwLDEwMCAzMCwxNTAiIGZpbGw9IiNjOTk5OWIiIHN0cm9rZT0iIzY2NiIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBvbHlnb24gcG9pbnRzPSIzMDAsMTUwIDMwMCwxMDAgMjAwLDEwMCAyNTAsMTUwIiBmaWxsPSIjY5OTk5YiIgc3Ryb2tlPSIjNjY2IiBzdHJva2Utd2lkdGg9IjIiLz48L3N2Zz4='
    },
    {
      id: 3,
      name: 'Glass Jar',
      wasteType: 'Glass',
      dataUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjE1MCIgeD0iMTAwIiB5PSIxMDAiIGZpbGw9IiM5OWZmZmYiIHN0cm9rZT0iIzY2NiIgc3Ryb2tlLXdpZHRoPSIyIi8+PHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIyMDAiIHg9IjEwMCIgeT0iMTUwIiByeT0iMTAiIGZpbGw9IiM5OWZmZmYiIHN0cm9rZT0iIzY2NiIgc3Ryb2tlLXdpZHRoPSIyIi8+PGxpbmUgeDE9IjEwMCIgeTE9IjEwMCIgeDI9IjIwMCIgeTI9IjEwMCIgc3Ryb2tlPSIjNjY2IiBzdHJva2Utd2lkdGg9IjIiLz48bGluZSB4MT0iMTAwIiB5MT0iMjUwIiB4Mj0iMjAwIiB5Mj0iMjUwIiBzdHJva2U9IiM2NjYiIHN0cm9rZS13aWR0aD0iMiIvPjwvc3ZnPg=='
    }
  ];

  const handleSampleImage = async (sample) => {
    try {
      const response = await fetch(sample.dataUrl);
      const blob = await response.blob();
      const file = new File([blob], `${sample.wasteType.toLowerCase()}.svg`, { type: 'image/svg+xml' });
      
      setImage(file);
      setImagePreview(sample.dataUrl);
      setResult(null);
      addToast(`Loaded sample: ${sample.name}`, 'info');
      
      setTimeout(() => handlePredict(), 500);
    } catch (err) {
      addToast('Failed to load sample image', 'error');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
      setResult(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handlePredict = async () => {
    if (!image) return;
    
    setLoading(true);
    setError('');
    setResult(null);
    setProcessingStep('uploading');
    setElapsedTime(0);
    
    // Start timer
    const startTime = Date.now();
    const timer = setInterval(() => {
      setElapsedTime(Date.now() - startTime);
    }, 100);

    // Compress image if needed
    let imageToSend = image;
    const originalSize = getImageSize(image);
    
    if (needsCompression(image, 0.5)) {
      addToast(`Compressing image (${originalSize}MB)...`, 'info');
      imageToSend = await compressImage(image, 800, 0.7);
      const newSize = getImageSize(imageToSend);
      console.log(`Image compressed: ${originalSize}MB -> ${newSize}MB`);
    }

    const formData = new FormData();
    formData.append('file', imageToSend);

    try {
      setProcessingStep('analyzing');
      
      // Simulate processing delay for effect
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const response = await axios.post('/smartbin-rbac-system/api/detect/with-info', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          addToast(`Uploading: ${progress}%`, 'info');
        }
      });
      
      setProcessingStep('classifying');
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Check if response has valid data
      if (!response.data || !response.data.data || !response.data.data.waste_type) {
        setError('⚠️ Unable to detect waste. Try uploading a clearer image with better lighting.');
        addToast('Unable to detect waste. Please try again with a clearer image.', 'error');
        setLoading(false);
        setProcessingStep('');
        return;
      }
      
      setResult(response.data.data);
      
      // Calculate and update impact
      const impact = calculateImpact(response.data.data.waste_type);
      setLastImpact(impact);
      setTotalImpact(prev => prev + impact);
      setShowImpact(true);
      
      addToHistory({
        image: imagePreview,
        waste_type: response.data.data.waste_type,
        confidence: response.data.data.confidence
      });
      addToast(`Successfully detected ${response.data.data.waste_type}!`, 'success');
    } catch (err) {
      // Fail Safe UX - Clear error handling for API failures
      const errorData = err.response?.data;
      const isNetworkError = !err.response;
      
      let errorMsg;
      
      if (isNetworkError) {
        // API is down or unreachable
        errorMsg = '⚠️ Detection failed. Please try again.';
      } else if (err.response?.status === 500) {
        errorMsg = '⚠️ Server error. Please try again later.';
      } else if (err.response?.status === 429) {
        errorMsg = '⚠️ Too many requests. Please wait a moment and try again.';
      } else if (err.response?.status >= 400 && err.response?.status < 500) {
        errorMsg = '⚠️ Detection failed. Please try again with a clearer image.';
      } else if (errorData) {
        if (typeof errorData === 'string') {
          errorMsg = errorData;
        } else if (errorData.message) {
          errorMsg = errorData.message;
        } else if (errorData.detail) {
          errorMsg = typeof errorData.detail === 'string' ? errorData.detail : errorData.detail.message || '⚠️ Detection failed. Please try again.';
        } else {
          errorMsg = '⚠️ Detection failed. Please try again.';
        }
      } else {
        errorMsg = '⚠️ Detection failed. Please try again.';
      }
      
      setError(errorMsg);
      addToast(errorMsg, 'error');
    } finally {
      setLoading(false);
      setProcessingStep('');
    }
  };

  // Format elapsed time for display
  const formatTime = (ms) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const reset = () => {
    setImage(null);
    setImagePreview(null);
    setResult(null);
    setError('');
    stopCameraStream();
  };

  // Export functions for structured data
  const exportToJSON = () => {
    if (!result) return;
    const data = {
      "Detection ID": `DET-${Date.now()}`,
      "Timestamp": new Date().toISOString(),
      "Waste Type": result.waste_type,
      "Confidence": `${(result.confidence * 100).toFixed(1)}%`,
      "Disposal Method": result.waste_info?.disposal || `Dispose in ${result.waste_type} bin`,
      "Recycling Tips": result.waste_info?.tips || [],
      "Environmental Impact": {
        "Weight": `${lastImpact.toFixed(2)} kg`,
        "CO2 Saved": `${(lastImpact * 2.5).toFixed(2)} kg`
      }
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smartbin-result-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Exported as JSON!', 'success');
  };

  const exportToCSV = () => {
    if (!result) return;
    const headers = ['Detection ID', 'Timestamp', 'Waste Type', 'Confidence', 'Disposal Method', 'Weight (kg)', 'CO2 Saved (kg)'];
    const row = [
      `DET-${Date.now()}`,
      new Date().toISOString(),
      result.waste_type,
      `${(result.confidence * 100).toFixed(1)}%`,
      result.waste_info?.disposal || `Dispose in ${result.waste_type} bin`,
      lastImpact.toFixed(2),
      (lastImpact * 2.5).toFixed(2)
    ];
    const csv = [headers.join(','), row.join(',')].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smartbin-result-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Exported as CSV!', 'success');
  };

  const getWasteCategoryColor = (wasteType) => {
    const colors = {
      Plastic: { bg: 'bg-blue-500/20', border: 'border-blue-500', text: 'text-blue-400', icon: '♻' },
      Paper: { bg: 'bg-amber-500/20', border: 'border-amber-500', text: 'text-amber-400', icon: '📄' },
      Glass: { bg: 'bg-emerald-500/20', border: 'border-emerald-500', text: 'text-emerald-400', icon: '🫙' },
      Metal: { bg: 'bg-slate-500/20', border: 'border-slate-500', text: 'text-slate-400', icon: '🔩' },
      Organic: { bg: 'bg-green-500/20', border: 'border-green-500', text: 'text-green-400', icon: '🌱' },
      Cardboard: { bg: 'bg-orange-500/20', border: 'border-orange-500', text: 'text-orange-400', icon: '📦' },
      Trash: { bg: 'bg-red-500/20', border: 'border-red-500', text: 'text-red-400', icon: '🗑' },
    };
    return colors[wasteType] || { bg: 'bg-purple-500/20', border: 'border-purple-500', text: 'text-purple-400', icon: '🎯' };
  };

  return (
    <div className="min-h-screen section-padding pt-24" style={{ 
      background: darkMode 
        ? 'linear-gradient(135deg, #0a0f0d 0%, #111916 50%, #0d1412 100%)' 
        : 'linear-gradient(135deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)'
    }}>
      <div className="max-w-3xl mx-auto">
        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
            style={{ 
              background: darkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.1)',
              border: '1px solid rgba(34, 197, 94, 0.3)'
            }}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-sm font-medium text-emerald-400">AI-Powered Detection</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4" style={{ color: darkMode ? '#fff' : '#111' }}>
            Waste <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">Detection</span>
          </h1>
          <p className="text-lg max-w-xl mx-auto" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
            Upload an image or use your camera to instantly identify waste type with AI precision
          </p>
        </motion.div>

        {/* Main Card */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }} 
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-3xl overflow-hidden"
          style={{ 
            background: darkMode 
              ? 'rgba(17, 25, 22, 0.8)'
              : 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(20px)',
            border: `1px solid ${darkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(0, 0, 0, 0.05)'}`,
            boxShadow: darkMode 
              ? '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
              : '0 25px 50px -12px rgba(0, 0, 0, 0.1)'
          }}
        >
          {/* Upload Area */}
          <div className="p-6 md:p-8">
            <AnimatePresence mode="wait">
              {!imagePreview && !useCamera && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative border-2 border-dashed rounded-3xl p-16 text-center cursor-pointer transition-all duration-300 ${isDragging ? 'scale-[1.02]' : 'hover:scale-[1.01]'}`}
                  style={{ 
                    borderColor: isDragging ? '#22c55e' : (darkMode ? '#243a31' : '#d1d5db'),
                    background: isDragging 
                      ? (darkMode ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.1)')
                      : (darkMode ? 'rgba(17, 25, 22, 0.5)' : 'rgba(249, 250, 251, 0.5)')
                  }}
                >
                  {/* Animated Icon Container */}
                  <motion.div
                    animate={{ y: [0, -15, 0], scale: [1, 1.05, 1] }}
                    transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                    className="mb-8"
                  >
                    <div className="w-28 h-28 mx-auto rounded-3xl flex items-center justify-center relative"
                      style={{ 
                        background: 'linear-gradient(135deg, #22c55e 0%, #14b8a6 100%)',
                        boxShadow: '0 20px 40px rgba(34, 197, 94, 0.3), inset 0 2px 0 rgba(255,255,255,0.2)'
                      }}
                    >
                      <FiUpload className="w-12 h-12 text-white" />
                      {/* Floating particles */}
                      <motion.div
                        animate={{ y: [0, -20], opacity: [1, 0] }}
                        transition={{ repeat: Infinity, duration: 2, delay: 0.5 }}
                        className="absolute -top-2 -right-2 w-4 h-4 bg-emerald-300 rounded-full"
                      />
                      <motion.div
                        animate={{ y: [0, -15], opacity: [1, 0] }}
                        transition={{ repeat: Infinity, duration: 2, delay: 1 }}
                        className="absolute -top-1 -left-2 w-3 h-3 bg-teal-300 rounded-full"
                      />
                    </div>
                  </motion.div>
                  
                  {/* Title */}
                  <h3 className="text-2xl font-bold mb-3" style={{ color: darkMode ? '#fff' : '#111' }}>
                    {isDragging ? '✨ Drop to Analyze!' : '📤 Upload Your Image'}
                  </h3>
                  
                  {/* Subtitle */}
                  <p className="text-lg mb-6" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                    Drag and drop anywhere or <span className="text-emerald-400 font-semibold">browse files</span>
                  </p>
                  
                  {/* File Types */}
                  <div className="flex flex-wrap justify-center gap-3 mb-6">
                    {['JPG', 'PNG', 'WEBP'].map((type, i) => (
                      <span 
                        key={type}
                        className="px-4 py-1.5 rounded-full text-xs font-medium"
                        style={{ 
                          background: darkMode ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.1)',
                          color: '#22c55e',
                          border: '1px solid rgba(34, 197, 94, 0.3)'
                        }}
                      >
                        {type}
                      </span>
                    ))}
                  </div>
                  
                  {/* Size limit */}
                  <p className="text-sm flex items-center justify-center gap-2" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}>
                    <span>📁</span> Maximum file size: 10MB
                  </p>
                  
                  {/* Quick Sample Images Button */}
                  <div className="mt-4">
                    <p className="text-sm mb-3 text-center" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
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
                            background: darkMode ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.1)',
                            color: '#22c55e',
                            border: '1px solid rgba(34, 197, 94, 0.3)'
                          }}
                        >
                          <FiZap className="w-4 h-4" />
                          {sample.name}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                  
                  <input 
                    ref={fileInputRef} 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileSelect} 
                    className="hidden" 
                  />
                  
                  {/* Decorative elements */}
                  <div className="absolute top-4 left-4 w-16 h-16 rounded-full bg-emerald-500/10 -z-10" />
                  <div className="absolute bottom-4 right-4 w-20 h-20 rounded-full bg-teal-500/10 -z-10" />
                </motion.div>
              )}

              {/* Camera View */}
              {useCamera && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="relative rounded-2xl overflow-hidden mb-6"
                >
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    muted
                    className="w-full aspect-video object-cover rounded-2xl"
                    style={{ backgroundColor: '#000' }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent rounded-2xl pointer-events-none" />
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 z-20">
                    <button 
                      type="button"
                      onClick={() => {
                        console.log('Capture button clicked');
                        captureImage();
                      }}
                      className="px-6 py-3 rounded-full font-semibold flex items-center gap-2 cursor-pointer"
                      style={{ 
                        background: 'linear-gradient(135deg, #22c55e, #14b8a6)',
                        color: '#fff',
                        border: 'none'
                      }}
                    >
                      <FiCamera /> Capture
                    </button>
                    <button 
                      type="button"
                      onClick={stopCameraStream}
                      className="px-6 py-3 rounded-full font-semibold cursor-pointer"
                      style={{ 
                        background: 'rgba(255, 255, 255, 0.2)',
                        color: '#fff',
                        border: '1px solid rgba(255,255,255,0.3)'
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Image Preview */}
              {imagePreview && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="mb-6"
                >
                  <div className="relative rounded-2xl overflow-hidden group">
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      className="w-full max-h-80 object-contain rounded-2xl"
                      style={{ background: darkMode ? '#0a0f0d' : '#f3f4f6' }}
                    />
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    
                    {/* Close Button */}
                    <motion.button 
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={reset}
                      className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md"
                      style={{ 
                        background: 'rgba(0, 0, 0, 0.5)',
                        border: '1px solid rgba(255, 255, 255, 0.1)'
                      }}
                    >
                      <FiX className="w-5 h-5 text-white" />
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4 justify-center mt-6">
              {!imagePreview && !useCamera && (
                <>
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-8 py-4 rounded-2xl font-semibold flex items-center gap-3"
                    style={{ 
                      background: 'linear-gradient(135deg, #22c55e 0%, #14b8a6 100%)',
                      color: '#fff',
                      boxShadow: '0 10px 30px rgba(34, 197, 94, 0.4), inset 0 2px 0 rgba(255,255,255,0.2)'
                    }}
                  >
                    <FiUpload className="w-5 h-5" />
                    <span>Upload Image</span>
                  </motion.button>
                  <div className="text-sm font-medium" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}>or</div>
                  <a
                    href="/camera"
                    className="px-8 py-4 rounded-2xl font-semibold flex items-center gap-3 text-decoration-none"
                    style={{ 
                      background: darkMode ? 'rgba(26, 41, 34, 0.8)' : 'rgba(240, 253, 244, 0.8)',
                      border: '2px solid',
                      borderColor: darkMode ? '#243a31' : '#d1fae5',
                      color: darkMode ? '#fff' : '#111'
                    }}
                  >
                    <FiCamera className="w-5 h-5 text-emerald-400" />
                    <span>Use Camera</span>
                  </a>
                </>
              )}
              
              {imagePreview && (
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handlePredict}
                  disabled={loading}
                  className="px-10 py-4 rounded-2xl font-bold flex items-center gap-3 disabled:opacity-50 relative overflow-hidden"
                  style={{ 
                    background: 'linear-gradient(135deg, #22c55e 0%, #14b8a6 100%)',
                    color: '#fff',
                    boxShadow: '0 10px 40px rgba(34, 197, 94, 0.4), inset 0 2px 0 rgba(255,255,255,0.2)'
                  }}
                >
                  {loading ? (
                    <>
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1 }}
                        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                      />
                      <span>Analyzing...</span>
                      {/* Progress Bar */}
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 overflow-hidden rounded-b-2xl">
                        <motion.div 
                          className="h-full bg-white"
                          initial={{ width: '0%' }}
                          animate={{ width: '100%' }}
                          transition={{ duration: 2, repeat: Infinity }}
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <FiCheckCircle className="w-5 h-5" />
                      <span>🔍 Detect Waste</span>
                    </>
                  )}
                </motion.button>
              )}
            </div>

            {/* Live System Feedback */}
            <AnimatePresence>
              {loading && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="mt-8"
                >
                  <div 
                    className="rounded-2xl p-6"
                    style={{ 
                      background: darkMode ? 'rgba(17, 25, 22, 0.8)' : 'rgba(249, 250, 251, 0.9)',
                      border: '1px solid rgba(34, 197, 94, 0.2)'
                    }}
                  >
                    {/* Status Header */}
                    <div className="flex items-center gap-3 mb-4">
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="w-3 h-3 rounded-full bg-emerald-400"
                      />
                      <span className="font-semibold" style={{ color: darkMode ? '#fff' : '#111' }}>
                        🧠 AI is analyzing your image...
                        <span className="ml-2 text-emerald-400 font-mono">
                          {formatTime(elapsedTime)}
                        </span>
                      </span>
                    </div>

                    {/* Processing Steps */}
                    <div className="space-y-3">
                      {/* Step 1: Upload */}
                      <div className={`flex items-center gap-3 ${processingStep === 'uploading' ? '' : ''}`}>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${processingStep === 'uploading' ? 'bg-emerald-500' : processingStep ? 'bg-emerald-500' : 'bg-emerald-500'}`}>
                          <span className="text-white text-xs">✓</span>
                        </div>
                        <span className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                          📤 Uploading image to server...
                        </span>
                      </div>

                      {/* Step 2: Analyzing */}
                      <div className="flex items-center gap-3">
                        {processingStep === 'analyzing' || processingStep === 'classifying' || !processingStep ? (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                            className="w-6 h-6 rounded-full border-2 border-emerald-500 border-t-transparent flex items-center justify-center"
                          />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
                            <span className="text-white text-xs">✓</span>
                          </div>
                        )}
                        <span className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                          🧠 Analyzing waste type using AI model...
                        </span>
                      </div>

                      {/* Step 3: Classifying */}
                      <div className={`flex items-center gap-3 ${processingStep === 'classifying' ? '' : 'opacity-50'}`}>
                        {processingStep === 'classifying' ? (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                            className="w-6 h-6 rounded-full border-2 border-emerald-500 border-t-transparent flex items-center justify-center"
                          />
                        ) : (
                          <div className="w-6 h-6 rounded-full border-2 border-gray-300 flex items-center justify-center">
                          </div>
                        )}
                        <span className="text-sm" style={{ color: processingStep === 'classifying' ? (darkMode ? '#fff' : '#111') : (darkMode ? '#6b7280' : '#9ca3af') }}>
                          ✅ Generating personalized recycling recommendations...
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-6">
                      <div className="flex justify-between text-xs mb-2">
                        <span style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>Progress</span>
                        <span className="text-emerald-400 font-medium">65%</span>
                      </div>
                      <div className="h-2 rounded-full overflow-hidden" style={{ background: darkMode ? '#1a2922' : '#e5e7eb' }}>
                        <motion.div
                          initial={{ width: '0%' }}
                          animate={{ width: '65%' }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-400"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mt-6 p-6 rounded-2xl"
                  style={{ 
                    background: darkMode 
                      ? 'linear-gradient(135deg, rgba(127, 29, 29, 0.2), rgba(153, 27, 27, 0.15))'
                      : 'linear-gradient(135deg, #fef2f2, #fee2e2)',
                    border: '1px solid rgba(239, 68, 68, 0.3)'
                  }}
                >
                  {/* Error Header */}
                  <div className="flex items-center gap-3 mb-4">
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center"
                    >
                      <FiAlertCircle className="w-6 h-6 text-red-500" />
                    </motion.div>
                    <div>
                      <h3 className="text-lg font-bold text-red-400">
                        {error.includes('Server error') ? '⚠️ Server Error' : error.includes('Too many') ? '⚠️ Rate Limited' : '⚠️ Detection Failed'}
                      </h3>
                      <p className="text-sm" style={{ color: darkMode ? '#fca5a5' : '#dc2626' }}>
                        {error.includes('Network') || error.includes('failed') ? 'The detection service is temporarily unavailable' : 'Something went wrong during detection'}
                      </p>
                    </div>
                  </div>

                  {/* Error Message */}
                  <p className="mb-4 px-4 py-2 rounded-lg text-sm" style={{ 
                    background: darkMode ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.5)',
                    color: darkMode ? '#fca5a5' : '#991b1b'
                  }}>
                    {error}
                  </p>

                  {/* Suggestions */}
                  <div className="space-y-2 mb-4">
                    <p className="text-sm font-medium" style={{ color: darkMode ? '#fca5a5' : '#991b1b' }}>
                      💡 Try these suggestions:
                    </p>
                    <ul className="space-y-1 text-sm" style={{ color: darkMode ? '#fca5a5' : '#7f1d1d' }}>
                      <li>• Upload a clearer image with better lighting</li>
                      <li>• Make sure the waste item is clearly visible</li>
                      <li>• Avoid blurry or dark photos</li>
                      <li>• Try a different angle</li>
                    </ul>
                  </div>

                  {/* Try Again Button */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={reset}
                    className="w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
                    style={{ 
                      background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                      color: '#fff'
                    }}
                  >
                    <FiRefreshCw />
                    Try Again
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Result Display */}
            <AnimatePresence>
              {result && (
                <motion.div 
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  className="mt-8"
                >
                  <div className="rounded-3xl overflow-hidden"
                    style={{ 
                      background: darkMode 
                        ? 'linear-gradient(135deg, rgba(17, 25, 22, 0.95), rgba(26, 41, 34, 0.95))'
                        : 'linear-gradient(135deg, #ffffff, #f0fdf4)',
                      border: '1px solid rgba(34, 197, 94, 0.3)',
                      boxShadow: '0 20px 60px rgba(34, 197, 94, 0.15)'
                    }}
                  >
                    {/* Header */}
                    <div className="p-6 border-b" style={{ borderColor: darkMode ? '#243a31' : '#e5e7eb' }}>
                      <div className="flex items-center gap-3">
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-12 h-12 rounded-2xl flex items-center justify-center"
                          style={{ 
                            background: 'linear-gradient(135deg, #22c55e, #14b8a6)',
                            boxShadow: '0 4px 15px rgba(34, 197, 94, 0.4)'
                          }}
                        >
                          <FiCheckCircle className="w-6 h-6 text-white" />
                        </motion.div>
                        <div className="flex-1">
                          <h3 className="text-xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
                            ✅ Detection Complete!
                          </h3>
                          <p className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                            AI successfully identified the waste type
                          </p>
                        </div>
                        {/* Share Button */}
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            const shareText = `🎯 SmartBin AI detected: ${result.waste_type} (${Math.round(result.confidence * 100)}% confidence) - Help save the planet! 🌍`;
                            if (navigator.share) {
                              navigator.share({
                                title: 'SmartBin AI Result',
                                text: shareText,
                              }).catch(() => {});
                            } else {
                              navigator.clipboard.writeText(shareText);
                              addToast('Result copied to clipboard!', 'success');
                            }
                          }}
                          className="px-4 py-2 rounded-lg flex items-center gap-2"
                          style={{ 
                            backgroundColor: darkMode ? '#1a2922' : '#ecfdf5',
                            border: '1px solid #22c55e'
                          }}
                        >
                          <FiShare2 className="text-emerald-400" />
                          <span className="text-sm font-medium text-emerald-400">Share</span>
                        </motion.button>

                        {/* Export JSON Button */}
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={exportToJSON}
                          className="px-4 py-2 rounded-lg flex items-center gap-2"
                          style={{ 
                            backgroundColor: darkMode ? '#1a2922' : '#ecfdf5',
                            border: '1px solid #22c55e'
                          }}
                        >
                          <FiDownload className="text-emerald-400" />
                          <span className="text-sm font-medium text-emerald-400">JSON</span>
                        </motion.button>

                        {/* Export CSV Button */}
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={exportToCSV}
                          className="px-4 py-2 rounded-lg flex items-center gap-2"
                          style={{ 
                            backgroundColor: darkMode ? '#1a2922' : '#ecfdf5',
                            border: '1px solid #22c55e'
                          }}
                        >
                          <FiDownload className="text-emerald-400" />
                          <span className="text-sm font-medium text-emerald-400">CSV</span>
                        </motion.button>
                      </div>
                    </div>

                    <div className="grid lg:grid-cols-2">
                      {/* Image with Bounding Box */}
                      <div className="relative p-6">
                        <p className="text-sm font-medium mb-3" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                          📷 Analyzed Image
                        </p>
                        <div className="relative rounded-2xl overflow-hidden">
                          <img 
                            src={imagePreview} 
                            alt="Analyzed" 
                            className="w-full h-64 object-contain"
                            style={{ background: darkMode ? '#0a0f0d' : '#f3f4f6' }}
                          />
                          
                          {/* Bounding Box Overlay */}
                          <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3 }}
                            className="absolute"
                            style={{
                              top: '20%',
                              left: '20%',
                              width: '60%',
                              height: '40%',
                              border: `3px solid ${getWasteCategoryColor(result.waste_type).text}`,
                              boxShadow: `0 0 20px ${getWasteCategoryColor(result.waste_type).text}40`,
                              borderRadius: '12px'
                            }}
                          >
                            {/* Label on bounding box */}
                            <div 
                              className="absolute -top-10 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full"
                              style={{ 
                                background: getWasteCategoryColor(result.waste_type).text,
                                boxShadow: '0 4px 15px rgba(0,0,0,0.3)'
                              }}
                            >
                              <span className="text-white text-sm font-bold">
                                {result.waste_type}
                              </span>
                            </div>
                          </motion.div>

                          {/* Corner markers */}
                          <div className="absolute top-4 left-4 w-4 h-4 border-l-2 border-t-2 border-white" />
                          <div className="absolute top-4 right-4 w-4 h-4 border-r-2 border-t-2 border-white" />
                          <div className="absolute bottom-4 left-4 w-4 h-4 border-l-2 border-b-2 border-white" />
                          <div className="absolute bottom-4 right-4 w-4 h-4 border-r-2 border-b-2 border-white" />
                        </div>
                      </div>

                      {/* Results Panel */}
                      <div className="p-6 space-y-4">
                        {/* Waste Type Badge */}
                        <div 
                          className="rounded-2xl p-5"
                          style={{ 
                            background: getWasteCategoryColor(result.waste_type).bg,
                            border: `2px solid ${getWasteCategoryColor(result.waste_type).border}`
                          }}
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-3xl">{getWasteCategoryColor(result.waste_type).icon}</span>
                            <div>
                              <p className="text-xs font-medium uppercase" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                                Detected Type
                              </p>
                              <p className={`text-2xl font-bold ${getWasteCategoryColor(result.waste_type).text}`}>
                                {result.waste_type}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Impact Calculator */}
                        {showImpact && result && (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="rounded-2xl p-5"
                            style={{ 
                              background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.2), rgba(16, 185, 129, 0.2))', 
                              border: '2px solid rgba(34, 197, 94, 0.5)' 
                            }}
                          >
                            <div className="flex items-center gap-3 mb-3">
                              <span className="text-3xl">🌱</span>
                              <div>
                                <p className="text-xs font-medium text-emerald-400 uppercase">Environmental Impact</p>
                                <p className="text-lg font-bold text-white">You helped recycle {lastImpact.toFixed(2)}kg {result.waste_type} waste!</p>
                              </div>
                            </div>
                            <div className="pt-3 border-t border-emerald-500/30">
                              <div className="flex justify-between items-center">
                                <span className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>Total Impact</span>
                                <span className="text-2xl font-bold text-emerald-400">
                                  {totalImpact.toFixed(1)}kg recycled
                                </span>
                              </div>
                            </div>
                          </motion.div>
                        )}

                        {/* Recommendation Engine */}
                        {result && (
                          (() => {
                            const wasteInfo = getWasteInfo(result.waste_type);
                            return (
                              <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="rounded-2xl p-5"
                                style={{ 
                                  background: darkMode ? 'rgba(17, 25, 22, 0.6)' : 'rgba(255, 255, 255, 0.8)',
                                  border: '2px solid rgba(59, 130, 246, 0.3)'
                                }}
                              >
                                <div className="flex items-center gap-2 mb-4">
                                  <span className="text-xl">💡</span>
                                  <span className="font-semibold" style={{ color: darkMode ? '#fff' : '#111' }}>Smart Recommendations</span>
                                </div>
                                
                                {/* Bin Recommendation */}
                                <div className="flex items-center gap-3 mb-4 p-3 rounded-xl" style={{ background: `${wasteInfo.binColor}20`, border: `1px solid ${wasteInfo.binColor}40` }}>
                                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg" style={{ background: wasteInfo.binColor }}>
                                    🗑️
                                  </div>
                                  <div>
                                    <p className="text-xs font-medium" style={{ color: wasteInfo.binColor }}>DISPOSE IN</p>
                                    <p className="font-bold" style={{ color: wasteInfo.binColor }}>{wasteInfo.bin}</p>
                                  </div>
                                </div>
                                
                                {/* Recommendations List */}
                                <div className="space-y-2">
                                  {wasteInfo.recommendations?.slice(0, 3).map((rec, idx) => (
                                    <div key={idx} className="flex items-start gap-2">
                                      <span className="text-emerald-400 mt-0.5">✓</span>
                                      <p className="text-sm" style={{ color: darkMode ? '#d1d5db' : '#4b5563' }}>{rec}</p>
                                    </div>
                                  ))}
                                </div>
                                
                                {/* Recycling Centers */}
                                <div className="mt-4 pt-3 border-t" style={{ borderColor: darkMode ? '#243a31' : '#e5e7eb' }}>
                                  <p className="text-xs font-medium mb-1" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>♻️ RECYCLING CENTERS</p>
                                  <p className="text-sm" style={{ color: darkMode ? '#d1d5db' : '#4b5563' }}>{wasteInfo.recyclingCenters}</p>
                                </div>
                              </motion.div>
                            );
                          })()
                        )}

                        {/* Confidence */}
                        {(() => {
                          const confidencePercent = (result.confidence * 100).toFixed(0);
                          const isHigh = result.confidence >= 0.75;
                          const isMedium = result.confidence >= 0.5 && result.confidence < 0.75;
                          const isLow = result.confidence < 0.5;
                          const confidenceColor = isHigh ? 'from-emerald-400 to-teal-400' : isMedium ? 'from-amber-400 to-orange-400' : 'from-red-400 to-rose-400';
                          const confidenceTextColor = isHigh ? 'text-emerald-400' : isMedium ? 'text-amber-400' : 'text-red-400';
                          const confidenceLabel = isHigh ? '🟢 High' : isMedium ? '🟡 Medium' : '🔴 Low';
                          const borderColor = isHigh ? 'rgba(34, 197, 94, 0.3)' : isMedium ? 'rgba(251, 191, 36, 0.3)' : 'rgba(248, 113, 113, 0.3)';
                          
                          return (
                            <div 
                              className="rounded-2xl p-5"
                              style={{ 
                                background: darkMode ? 'rgba(17, 25, 22, 0.6)' : 'rgba(255, 255, 255, 0.8)',
                                border: `2px solid ${borderColor}`
                              }}
                            >
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-medium" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                                  🎯 Confidence Score
                                </span>
                                <span className={`text-2xl font-bold ${confidenceTextColor}`}>
                                  {confidencePercent}%
                                </span>
                              </div>
                              <div className="h-3 rounded-full overflow-hidden mb-2" style={{ background: darkMode ? '#1a2922' : '#e5e7eb' }}>
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${result.confidence * 100}%` }}
                                  transition={{ duration: 1, delay: 0.5 }}
                                  className={`h-full rounded-full bg-gradient-to-r ${confidenceColor}`}
                                />
                              </div>
                              <div className="flex justify-center">
                                <span className={`text-sm font-semibold px-3 py-1 rounded-full ${confidenceTextColor} bg-opacity-10`}>
                                  {confidenceLabel} Confidence
                                </span>
                              </div>
                            </div>
                          );
                        })()}

                        {/* Disposal Instructions & Smart Suggestions */}
                        {(() => {
                          const info = getWasteInfo(result.waste_type);
                          return (
                            <div className="space-y-4">
                              {/* Disposal Bin */}
                              <div 
                                className="rounded-2xl p-5"
                                style={{ 
                                  background: darkMode ? 'rgba(17, 25, 22, 0.6)' : 'rgba(255, 255, 255, 0.8)',
                                  border: '2px solid rgba(34, 197, 94, 0.3)'
                                }}
                              >
                                <div className="flex items-center gap-2 mb-3">
                                  <span className="text-lg">🗑️</span>
                                  <span className="font-semibold" style={{ color: darkMode ? '#fff' : '#111' }}>
                                    How to Dispose
                                  </span>
                                </div>
                                <p className="text-sm" style={{ color: darkMode ? '#d1d5db' : '#4b5563' }}>
                                  {result.waste_info?.disposal || `Dispose in the ${result.waste_type} bin`}
                                </p>
                              </div>

                              {/* Smart Tips */}
                              <div 
                                className="rounded-2xl p-5"
                                style={{ 
                                  background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(20, 184, 166, 0.1))',
                                  border: '2px solid rgba(34, 197, 94, 0.2)'
                                }}
                              >
                                <div className="flex items-center gap-2 mb-3">
                                  <span className="text-lg">💡</span>
                                  <span className="font-semibold" style={{ color: darkMode ? '#fff' : '#111' }}>
                                    Smart Recycling Tips
                                  </span>
                                </div>
                                <ul className="space-y-2">
                                  {info.tips.slice(0, 3).map((tip, i) => (
                                    <motion.li
                                      key={i}
                                      initial={{ opacity: 0, x: -20 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      transition={{ delay: 0.6 + i * 0.1 }}
                                      className="flex items-start gap-2 text-sm"
                                    >
                                      <span className="text-emerald-400 mt-0.5">✓</span>
                                      <span style={{ color: darkMode ? '#d1d5db' : '#4b5563' }}>{tip}</span>
                                    </motion.li>
                                  ))}
                                </ul>
                              </div>

                              {/* Environmental Impact */}
                              <div 
                                className="rounded-2xl p-5"
                                style={{ 
                                  background: darkMode ? 'rgba(17, 25, 22, 0.6)' : 'rgba(255, 255, 255, 0.8)',
                                  border: '2px solid rgba(34, 197, 94, 0.3)'
                                }}
                              >
                                <div className="flex items-center gap-2 mb-3">
                                  <span className="text-lg">🌍</span>
                                  <span className="font-semibold" style={{ color: darkMode ? '#fff' : '#111' }}>
                                    Environmental Impact
                                  </span>
                                </div>
                                <p className="text-sm" style={{ color: darkMode ? '#d1d5db' : '#4b5563' }}>
                                  {info.impact}
                                </p>
                              </div>

                              {/* Explainable AI */}
                              {result.explanation && (
                                <div 
                                  className="rounded-2xl p-5"
                                  style={{ 
                                    background: darkMode ? 'rgba(59, 130, 246, 0.15)' : 'rgba(59, 130, 246, 0.1)',
                                    border: '2px solid rgba(59, 130, 246, 0.4)'
                                  }}
                                >
                                  <div className="flex items-center gap-2 mb-3">
                                    <span className="text-lg">🤖</span>
                                    <span className="font-semibold" style={{ color: '#3b82f6' }}>
                                      {result.explanation.title}
                                    </span>
                                  </div>
                                  <p className="text-xs mb-3" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                                    💥 {result.explanation.subtitle}
                                  </p>
                                  <ul className="space-y-2">
                                    {result.explanation.reasons?.map((reason, i) => (
                                      <li key={i} className="flex items-start gap-2 text-sm" style={{ color: darkMode ? '#d1d5db' : '#4b5563' }}>
                                        <span className="text-blue-400 mt-0.5">▸</span>
                                        <span>{reason}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4 justify-center p-6 border-t" style={{ borderColor: darkMode ? '#243a31' : '#e5e7eb' }}>
                    <button onClick={() => { setImage(null); setImagePreview(null); setResult(null); }} className="px-6 py-3 rounded-full font-medium flex items-center justify-center gap-2" style={{ background: darkMode ? '#1a2922' : '#f0fdf4', border: `1px solid ${darkMode ? '#243a31' : '#d1fae5'}`, color: darkMode ? '#fff' : '#111' }}>
                      <FiUpload /> Upload New
                    </button>
                    <button onClick={handlePredict} disabled={loading || !image} className="px-6 py-3 rounded-full font-medium flex items-center justify-center gap-2" style={{ background: 'linear-gradient(135deg, #22c55e, #14b8a6)', color: '#fff' }}>
                      <FiRefreshCw className={loading ? 'animate-spin' : ''} /> Detect Again
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
      
      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default Detection;
