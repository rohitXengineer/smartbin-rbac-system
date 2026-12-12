import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCamera, FiRefreshCw, FiCheckCircle, FiX, FiArrowLeft, FiVolume2, FiVolumeX, FiClock, FiUpload } from 'react-icons/fi';
import axios from 'axios';
import { useTheme } from '../context/ThemeContext';
import { useScanHistory } from '../hooks/useScanHistory';
import { getWasteInfo } from '../data/wasteInfo';
import { soundPlayer } from '../utils/sounds';

// Impact calculator - estimated weight per waste type (in kg)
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

const Camera = () => {
  const { darkMode } = useTheme();
  const { addToHistory } = useScanHistory();
  const [stream, setStream] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraType, setCameraType] = useState('environment');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showTips, setShowTips] = useState(false);
  const [realTimeMode, setRealTimeMode] = useState(false);
  const [realTimeResult, setRealTimeResult] = useState(null);
  const [realTimeLoading, setRealTimeLoading] = useState(false);
  const [totalImpact, setTotalImpact] = useState(() => {
    const saved = window.demoStore.getItem('smartbin_total_impact');
    return saved ? parseFloat(saved) : 0;
  });
  const [showImpact, setShowImpact] = useState(false);
  const [lastImpact, setLastImpact] = useState(0);
  const [processingStep, setProcessingStep] = useState('');
  const videoRef = useRef(null);

  // Save impact to window.demoStore
  useEffect(() => {
    window.demoStore.setItem('smartbin_total_impact', totalImpact.toString());
  }, [totalImpact]);
  const fileInputRef = useRef(null);
  const realTimeIntervalRef = useRef(null);
  const lastDetectedTypeRef = useRef(null);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
      if (realTimeIntervalRef.current) {
        clearInterval(realTimeIntervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const startCamera = async (type = cameraType, forcePermission = false) => {
    try {
      stopCamera();
      setError('');
      setCameraReady(false);
      
      const constraints = {
        video: { facingMode: type, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false
      };
      
      let mediaStream;
      
      if (forcePermission) {
        // This will trigger the permission prompt
        mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      
      mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      setCameraReady(true);
      soundEnabled && soundPlayer.playClick();
    } catch (err) {
      console.error('Camera error:', err);
      setCameraReady(false);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('camera_permission_denied');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError('No camera found. Please connect a camera and try again.');
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        setError('Camera is in use by another app. Please close other apps using the camera.');
      } else {
        setError('Unable to access camera. Please check your camera settings.');
      }
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCapturedImage(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setCameraReady(false);
  };

  const switchCamera = () => {
    const newType = cameraType === 'environment' ? 'user' : 'environment';
    setCameraType(newType);
    startCamera(newType);
  };

  // Real-time detection function
  const performRealTimeDetection = async () => {
    if (!videoRef.current || realTimeLoading) return;
    
    const video = videoRef.current;
    if (video.readyState !== 4) return;
    
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    
    setRealTimeLoading(true);
    try {
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      const file = new File([blob], 'frame.jpg', { type: 'image/jpeg' });
      
      const formData = new FormData();
      formData.append('file', file);
      
      const apiResponse = await axios.post('/smartbin-rbac-system/api/detect/with-info', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 5000
      });
      
      const detectionResult = apiResponse.data.data;
      setRealTimeResult(detectionResult);
      
      // Play sound if waste type changed
      if (lastDetectedTypeRef.current !== detectionResult.waste_type && soundEnabled) {
        soundPlayer.playDetection();
        lastDetectedTypeRef.current = detectionResult.waste_type;
      }
    } catch (err) {
      console.log('Real-time detection error:', err.message);
    } finally {
      setRealTimeLoading(false);
    }
  };

  // Toggle real-time mode
  const toggleRealTimeMode = () => {
    if (realTimeMode) {
      // Turn off real-time mode
      if (realTimeIntervalRef.current) {
        clearInterval(realTimeIntervalRef.current);
        realTimeIntervalRef.current = null;
      }
      setRealTimeMode(false);
      setRealTimeResult(null);
      lastDetectedTypeRef.current = null;
    } else {
      // Turn on real-time mode
      setRealTimeMode(true);
      // Run detection immediately
      performRealTimeDetection();
      // Then run every 2 seconds
      realTimeIntervalRef.current = setInterval(performRealTimeDetection, 2000);
    }
  };

  const captureImage = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1920;
    canvas.height = video.videoHeight || 1080;
    const ctx = canvas.getContext('2d');
    if (cameraType === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
    setCapturedImage(dataUrl);
    stopCamera();
    soundEnabled && soundPlayer.playCapture();
  };

  const retakePhoto = () => {
    setCapturedImage(null);
    setResult(null);
    setShowTips(false);
    startCamera();
  };

  const analyzeImage = async () => {
    if (!capturedImage) return;
    setLoading(true);
    setError('');
    setProcessingStep('uploading');
    
    try {
      let file;
      
      if (capturedImage.startsWith('data:')) {
        // It's a base64 data URL
        const response = await fetch(capturedImage);
        const blob = await response.blob();
        file = new File([blob], 'capture.jpg', { type: blob.type || 'image/jpeg' });
      } else {
        // It's a URL
        const response = await fetch(capturedImage);
        const blob = await response.blob();
        file = new File([blob], 'capture.jpg', { type: blob.type || 'image/jpeg' });
      }
      
      setProcessingStep('analyzing');
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const formData = new FormData();
      formData.append('file', file);
      const apiResponse = await axios.post('/smartbin-rbac-system/api/detect/with-info', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      setProcessingStep('classifying');
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const data = apiResponse.data.data;  // Extract data from response
      
      // Check if response has valid data
      if (!data || !data.waste_type) {
        setError('⚠️ Unable to detect waste. Try uploading a clearer image with better lighting.');
        soundEnabled && soundPlayer.playError();
        setLoading(false);
        setProcessingStep('');
        return;
      }
      
      setResult(data);
      
      // Calculate and update impact
      const impact = calculateImpact(data.waste_type);
      setLastImpact(impact);
      setTotalImpact(prev => prev + impact);
      setShowImpact(true);
      
      // Save to history
      addToHistory({
        image: capturedImage,
        waste_type: data.waste_type,
        confidence: data.confidence
      });
      soundEnabled && soundPlayer.playSuccess();
    } catch (err) {
      const errorData = err.response?.data;
      let errorMsg = '⚠️ Unable to detect waste. Try uploading a clearer image with better lighting.';
      if (errorData) {
        if (typeof errorData === 'string') {
          errorMsg = errorData;
        } else if (errorData.message) {
          errorMsg = errorData.message;
        } else if (errorData.detail) {
          errorMsg = typeof errorData.detail === 'string' ? errorData.detail : errorData.detail.message || '⚠️ Unable to detect waste. Try uploading a clearer image.';
        }
      }
      setError(errorMsg);
      soundEnabled && soundPlayer.playError();
    } finally {
      setLoading(false);
      setProcessingStep('');
    }
  };

  const wasteInfo = result ? getWasteInfo(result.waste_type) : null;

  return (
    <div className="min-h-screen section-padding pt-24" style={{ 
      background: darkMode ? 'linear-gradient(135deg, #0a0f0d 0%, #111916 50%, #0d1412 100%)' : 'linear-gradient(135deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)'
    }}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: darkMode ? '#fff' : '#111' }}>
            Camera <span className="text-emerald-400">Capture</span>
          </h1>
          <p style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>Position the waste item in frame and capture</p>
        </motion.div>

        <AnimatePresence mode="wait">
          {!capturedImage ? (
            <motion.div key="camera" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="rounded-3xl overflow-hidden" style={{ background: darkMode ? 'rgba(17, 25, 22, 0.9)' : 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(20px)', border: `1px solid ${darkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(0, 0, 0, 0.05)'}` }}>
              <div className="relative aspect-[4/3] md:aspect-[16/9] bg-black">
                {stream ? (
                  <>
                    <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover ${cameraType === 'user' ? 'scale-x-[-1]' : ''}`} />
                    <div className="absolute inset-0 pointer-events-none">
                      <div className="absolute top-8 left-8 w-16 h-16 border-l-4 border-t-4 border-emerald-400/60" />
                      <div className="absolute top-8 right-8 w-16 h-16 border-r-4 border-t-4 border-emerald-400/60" />
                      <div className="absolute bottom-8 left-8 w-16 h-16 border-l-4 border-b-4 border-emerald-400/60" />
                      <div className="absolute bottom-8 right-8 w-16 h-16 border-r-4 border-b-4 border-emerald-400/60" />
                    </div>
                    <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                      <button onClick={switchCamera} className="p-3 rounded-full bg-black/50 backdrop-blur-md text-white hover:bg-black/70 transition">
                        <FiRefreshCw className="w-5 h-5" />
                      </button>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={toggleRealTimeMode} 
                          className={`px-4 py-2 rounded-full backdrop-blur-md text-sm font-medium flex items-center gap-2 transition-all ${realTimeMode ? 'bg-emerald-500 text-white' : 'bg-black/50 text-white hover:bg-black/70'}`}
                        >
                          {realTimeLoading ? (
                            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
                          ) : (
                            <span className={`w-2 h-2 rounded-full ${realTimeMode ? 'bg-white animate-pulse' : 'bg-gray-400'}`} />
                          )}
                          {realTimeMode ? 'Live ON' : 'Live Mode'}
                        </button>
                        <button onClick={() => { soundEnabled ? soundPlayer.setEnabled(false) : soundPlayer.setEnabled(true); setSoundEnabled(!soundEnabled); }} className="p-2 rounded-full bg-black/50 backdrop-blur-md text-white mr-2">
                          {soundEnabled ? <FiVolume2 className="w-4 h-4" /> : <FiVolumeX className="w-4 h-4" />}
                        </button>
                        <div className="px-4 py-2 rounded-full bg-black/50 backdrop-blur-md text-white text-sm flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          {cameraType === 'environment' ? 'Back' : 'Front'} Camera
                        </div>
                      </div>
                    </div>
                    <div className="absolute bottom-24 left-1/2 -translate-x-1/2 text-center">
                      {realTimeMode ? (
                        <p className="text-emerald-400 text-sm bg-black/40 px-4 py-2 rounded-full backdrop-blur-md flex items-center gap-2">
                          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                          Real-time detection active
                        </p>
                      ) : (
                        <p className="text-white/80 text-sm bg-black/40 px-4 py-2 rounded-full backdrop-blur-md">Position waste item within the frame</p>
                      )}
                    </div>
                    
                    {/* Real-time Detection Overlay */}
                    {realTimeMode && realTimeResult && (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute bottom-32 left-4 right-4"
                      >
                        <div className="max-w-md mx-auto bg-black/80 backdrop-blur-md rounded-2xl p-4 border border-emerald-500/50">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-emerald-400 font-semibold flex items-center gap-2">
                              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                              Real-time Detection
                            </span>
                            {(() => {
                              const conf = (realTimeResult.confidence * 100).toFixed(0);
                              const isHigh = realTimeResult.confidence >= 0.75;
                              const isMed = realTimeResult.confidence >= 0.5;
                              return (
                                <span className={`text-sm font-bold ${isHigh ? 'text-emerald-400' : isMed ? 'text-amber-400' : 'text-red-400'}`}>
                                  {conf}%
                                </span>
                              );
                            })()}
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center text-2xl">
                              {realTimeResult.waste_info?.emoji || '🗑️'}
                            </div>
                            <div className="flex-1">
                              <p className="text-white font-bold text-lg">{realTimeResult.waste_type}</p>
                              <p className="text-gray-400 text-sm">{realTimeResult.waste_info?.disposal || 'Dispose properly'}</p>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    {error ? (
                      <div className="text-center p-8">
                        {error === 'camera_permission_denied' ? (
                          <>
                            <p className="text-red-400 mb-4">Camera permission denied</p>
                            <p className="text-gray-400 mb-6 text-sm">Please allow camera access in your browser settings, or upload an image below:</p>
                            <div className="flex flex-col gap-3">
                              <button onClick={() => startCamera()} className="px-6 py-3 rounded-full bg-emerald-500 text-white">Try Again</button>
                              <label className="px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white cursor-pointer flex items-center justify-center gap-2 transition-colors">
                                <FiUpload className="w-5 h-5" /> Upload Image
                                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                              </label>
                            </div>
                          </>
                        ) : (
                          <>
                            <p className="text-red-400 mb-4">{error}</p>
                            <button onClick={() => startCamera()} className="px-6 py-3 rounded-full bg-emerald-500 text-white">Try Again</button>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-white">
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full" />
                        Loading camera...
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="p-6 md:p-8">
                {!realTimeMode && (
                  <>
                    <div className="flex justify-center">
                      <button onClick={captureImage} disabled={!stream || loading} className="w-20 h-20 rounded-full flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed" style={{ background: 'linear-gradient(135deg, #22c55e, #14b8a6)', boxShadow: '0 4px 20px rgba(34, 197, 94, 0.4)' }}>
                        <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                          <FiCamera className="w-8 h-8 text-white" />
                        </div>
                      </button>
                    </div>
                    <p className="text-center mt-4" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>Tap to capture</p>
                  </>
                )}
                {realTimeMode && (
                  <div className="text-center py-4">
                    <p className="text-emerald-400 font-medium">Live detection enabled</p>
                    <p className="text-sm mt-1" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>Toggle off to enable manual capture</p>
                  </div>
                )}
              </div>
            </motion.div>
          ) : !result ? (
            <motion.div key="preview" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="rounded-3xl overflow-hidden" style={{ background: darkMode ? 'rgba(17, 25, 22, 0.9)' : 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(20px)', border: `1px solid ${darkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(0, 0, 0, 0.05)'}` }}>
              <div className="p-6 md:p-8">
                <img src={capturedImage} alt="Captured" className="w-full rounded-2xl mb-6" />
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button onClick={retakePhoto} className="px-6 py-3 rounded-full font-medium flex items-center justify-center gap-2" style={{ background: darkMode ? '#1a2922' : '#f0fdf4', border: `1px solid ${darkMode ? '#243a31' : '#d1fae5'}`, color: darkMode ? '#fff' : '#111' }}>
                    <FiArrowLeft /> Retake
                  </button>
                  <button onClick={analyzeImage} disabled={loading} className="px-8 py-3 rounded-full font-semibold flex items-center justify-center gap-2 disabled:opacity-50" style={{ background: 'linear-gradient(135deg, #22c55e, #14b8a6)', color: '#fff' }}>
                    {loading ? (
                      <>
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
                        {processingStep === 'uploading' ? 'Uploading...' : processingStep === 'analyzing' ? 'Analyzing...' : processingStep === 'classifying' ? 'Classifying...' : 'Processing...'}
                      </>
                    ) : (<><FiCheckCircle /> Analyze Waste</>)}
                  </button>
                </div>
                {error && <p className="text-red-400 text-center mt-4">{error}</p>}
              </div>
            </motion.div>
          ) : (
            <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="rounded-3xl overflow-hidden" style={{ background: darkMode ? 'rgba(17, 25, 22, 0.9)' : 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(20px)', border: `1px solid ${darkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(0, 0, 0, 0.05)'}` }}>
                {/* Header */}
                <div className="p-6 border-b" style={{ borderColor: darkMode ? '#243a31' : '#e5e7eb' }}>
                  <div className="flex items-center gap-3">
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #22c55e, #14b8a6)', boxShadow: '0 4px 15px rgba(34, 197, 94, 0.4)' }}>
                      <FiCheckCircle className="w-6 h-6 text-white" />
                    </motion.div>
                    <div>
                      <h3 className="text-xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>✅ Detection Complete!</h3>
                      <p className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>AI successfully identified the waste type</p>
                    </div>
                  </div>
                </div>

                <div className="grid lg:grid-cols-2">
                  {/* Image with Bounding Box */}
                  <div className="relative p-6">
                    <p className="text-sm font-medium mb-3" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>📷 Analyzed Image</p>
                    <div className="relative rounded-2xl overflow-hidden">
                      <img src={capturedImage} alt="Analyzed" className="w-full h-64 object-contain" style={{ background: darkMode ? '#0a0f0d' : '#f3f4f6' }} />
                      {/* Bounding Box */}
                      <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }} className="absolute" style={{ top: '20%', left: '20%', width: '60%', height: '40%', border: `3px solid #22c55e`, boxShadow: '0 0 20px #22c55e40', borderRadius: '12px' }}>
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full" style={{ background: '#22c55e', boxShadow: '0 4px 15px rgba(0,0,0,0.3)' }}>
                          <span className="text-white text-sm font-bold">{result.waste_type}</span>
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
                    <div className="rounded-2xl p-5" style={{ background: wasteInfo.color === 'blue' ? 'rgba(59, 130, 246, 0.15)' : wasteInfo.color === 'amber' ? 'rgba(245, 158, 11, 0.15)' : wasteInfo.color === 'emerald' ? 'rgba(16, 185, 129, 0.15)' : wasteInfo.color === 'green' ? 'rgba(34, 197, 94, 0.15)' : wasteInfo.color === 'orange' ? 'rgba(249, 115, 22, 0.15)' : 'rgba(239, 68, 68, 0.15)', border: `2px solid ${wasteInfo.color === 'blue' ? '#3b82f6' : wasteInfo.color === 'amber' ? '#f59e0b' : wasteInfo.color === 'emerald' ? '#10b981' : wasteInfo.color === 'green' ? '#22c55e' : wasteInfo.color === 'orange' ? '#f97316' : '#ef4444'}` }}>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-3xl">{wasteInfo.icon}</span>
                        <div>
                          <p className="text-xs font-medium uppercase" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>Detected Type</p>
                          <p className="text-2xl font-bold" style={{ color: wasteInfo.color === 'blue' ? '#3b82f6' : wasteInfo.color === 'amber' ? '#f59e0b' : wasteInfo.color === 'emerald' ? '#10b981' : wasteInfo.color === 'green' ? '#22c55e' : wasteInfo.color === 'orange' ? '#f97316' : '#ef4444' }}>{result.waste_type}</p>
                        </div>
                      </div>
                    </div>

                    {/* Impact Calculator */}
                    {showImpact && (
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
                    {result && wasteInfo && (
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
                        <div className="rounded-2xl p-5" style={{ background: darkMode ? 'rgba(17, 25, 22, 0.6)' : 'rgba(255, 255, 255, 0.8)', border: `2px solid ${borderColor}` }}>
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-sm font-medium" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>🎯 Confidence Score</span>
                            <span className={`text-2xl font-bold ${confidenceTextColor}`}>{confidencePercent}%</span>
                          </div>
                          <div className="h-3 rounded-full overflow-hidden mb-2" style={{ background: darkMode ? '#1a2922' : '#e5e7eb' }}>
                            <motion.div initial={{ width: 0 }} animate={{ width: `${result.confidence * 100}%` }} transition={{ duration: 1, delay: 0.5 }} className={`h-full rounded-full bg-gradient-to-r ${confidenceColor}`} />
                          </div>
                          <div className="flex justify-center">
                            <span className={`text-sm font-semibold px-3 py-1 rounded-full ${confidenceTextColor} bg-opacity-10`}>
                              {confidenceLabel} Confidence
                            </span>
                          </div>
                        </div>
                      );
                    })()}

                    {/* How to Dispose */}
                    <div className="rounded-2xl p-5" style={{ background: darkMode ? 'rgba(17, 25, 22, 0.6)' : 'rgba(255, 255, 255, 0.8)', border: '2px solid rgba(34, 197, 94, 0.3)' }}>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-lg">🗑️</span>
                        <span className="font-semibold" style={{ color: darkMode ? '#fff' : '#111' }}>How to Dispose</span>
                      </div>
                      <p className="text-sm" style={{ color: darkMode ? '#d1d5db' : '#4b5563' }}>{result.waste_info?.disposal || `Dispose in the ${result.waste_type} bin`}</p>
                    </div>

                    {/* Smart Recycling Tips */}
                    <div className="rounded-2xl p-5" style={{ background: darkMode ? 'rgba(17, 25, 22, 0.6)' : 'rgba(255, 255, 255, 0.8)', border: '2px solid rgba(34, 197, 94, 0.3)' }}>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-lg">💡</span>
                        <span className="font-semibold" style={{ color: darkMode ? '#fff' : '#111' }}>Smart Recycling Tips</span>
                      </div>
                      <ul className="space-y-2">
                        {wasteInfo.tips.map((tip, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                            <FiCheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Environmental Impact */}
                    <div className="rounded-2xl p-5" style={{ background: darkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)', border: '2px solid rgba(34, 197, 94, 0.3)' }}>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">🌍</span>
                        <span className="font-semibold" style={{ color: darkMode ? '#6ee7b7' : '#059669' }}>Environmental Impact</span>
                      </div>
                      <p className="text-sm" style={{ color: darkMode ? '#d1d5db' : '#4b5563' }}>{wasteInfo.impact}</p>
                    </div>

                    {/* Explainable AI */}
                    {result.explanation && (
                      <div className="rounded-2xl p-5" style={{ background: darkMode ? 'rgba(59, 130, 246, 0.15)' : 'rgba(59, 130, 246, 0.1)', border: '2px solid rgba(59, 130, 246, 0.4)' }}>
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-lg">🤖</span>
                          <span className="font-semibold" style={{ color: '#3b82f6' }}>{result.explanation.title}</span>
                        </div>
                        <p className="text-xs mb-3" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>💥 {result.explanation.subtitle}</p>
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
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center p-6 border-t" style={{ borderColor: darkMode ? '#243a31' : '#e5e7eb' }}>
                  <button onClick={retakePhoto} className="px-6 py-3 rounded-full font-medium flex items-center justify-center gap-2" style={{ background: darkMode ? '#1a2922' : '#f0fdf4', border: `1px solid ${darkMode ? '#243a31' : '#d1fae5'}`, color: darkMode ? '#fff' : '#111' }}>
                    <FiCamera /> Scan Another
                  </button>
                  <button onClick={analyzeImage} disabled={loading} className="px-6 py-3 rounded-full font-medium flex items-center justify-center gap-2" style={{ background: 'linear-gradient(135deg, #22c55e, #14b8a6)', color: '#fff' }}>
                    <FiRefreshCw className={loading ? 'animate-spin' : ''} /> Detect Again
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Camera;
