import { FiGithub, FiTwitter, FiLinkedin, FiInstagram, FiRefreshCw, FiActivity } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { useState, useEffect } from 'react';

const Footer = () => {
  const { darkMode } = useTheme();
  const [lastScan, setLastScan] = useState({ type: 'Plastic', confidence: 92 });

  useEffect(() => {
    const types = ['Plastic', 'Paper', 'Glass', 'Metal', 'Organic', 'Cardboard'];
    const interval = setInterval(() => {
      setLastScan({
        type: types[Math.floor(Math.random() * types.length)],
        confidence: 85 + Math.floor(Math.random() * 14)
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const quickLinks = [
    { name: 'Home', path: '/#' },
    { name: 'About', path: '/#about' },
    { name: 'How It Works', path: '/#how-it-works' },
    { name: 'Detection', path: '/detect' },
    { name: 'Technologies', path: '/#technologies' },
    { name: 'Contact', path: '/#contact' },
  ];

  const socialLinks = [
    { icon: FiGithub, href: '#', label: 'GitHub' },
    { icon: FiTwitter, href: '#', label: 'Twitter' },
    { icon: FiLinkedin, href: '#', label: 'LinkedIn' },
    { icon: FiInstagram, href: '#', label: 'Instagram' },
  ];

  const GithubIcon = FiGithub;
  const TwitterIcon = FiTwitter;
  const LinkedinIcon = FiLinkedin;
  const InstagramIcon = FiInstagram;

  return (
    <>
      <div 
        className="py-3 px-4 flex items-center justify-center gap-4 text-sm"
        style={{ backgroundColor: darkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.08)' }}
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-medium" style={{ color: darkMode ? '#22c55e' : '#16a34a' }}>WasteNet Active</span>
        </div>
        <span style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}>|</span>
        <div className="flex items-center gap-2" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
          <FiActivity size={14} className="text-emerald-400" />
          <span>Last scan: <span className="font-medium text-emerald-400">{lastScan.type}</span> ({lastScan.confidence}%)</span>
        </div>
        <span style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}>|</span>
        <div style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
          ⚡ 280ms
        </div>
      </div>

      <footer style={{ backgroundColor: darkMode ? '#0a0f0d' : '#ffffff' }}>
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <a href="/" className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center">
                  <FiRefreshCw className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold" style={{ color: darkMode ? '#ffffff' : '#111827' }}>
                  SmartBin <span className="text-emerald-500">AI</span>
                </span>
              </a>
              <p className="mb-6 max-w-md" style={{ color: darkMode ? '#9ca3af' : '#4b5563' }}>
                AI-powered Vision-Based Waste Detection system using computer vision and deep learning for efficient automated waste classification and recycling.
              </p>
              <div className="flex gap-4">
                <a
                  href="#"
                  aria-label="GitHub"
                  className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300"
                  style={{ 
                    backgroundColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                    color: darkMode ? '#9ca3af' : '#4b5563'
                  }}
                >
                  <GithubIcon className="w-5 h-5" />
                </a>
                <a
                  href="#"
                  aria-label="Twitter"
                  className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300"
                  style={{ 
                    backgroundColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                    color: darkMode ? '#9ca3af' : '#4b5563'
                  }}
                >
                  <TwitterIcon className="w-5 h-5" />
                </a>
                <a
                  href="#"
                  aria-label="LinkedIn"
                  className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300"
                  style={{ 
                    backgroundColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                    color: darkMode ? '#9ca3af' : '#4b5563'
                  }}
                >
                  <LinkedinIcon className="w-5 h-5" />
                </a>
                <a
                  href="#"
                  aria-label="Instagram"
                  className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300"
                  style={{ 
                    backgroundColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                    color: darkMode ? '#9ca3af' : '#4b5563'
                  }}
                >
                  <InstagramIcon className="w-5 h-5" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4" style={{ color: darkMode ? '#ffffff' : '#111827' }}>Quick Links</h4>
              <ul className="space-y-2">
                {quickLinks.map((link, index) => (
                  <li key={index}>
                    <a 
                      href={link.path}
                      className="hover:text-emerald-400 transition-colors"
                      style={{ color: darkMode ? '#9ca3af' : '#4b5563' }}
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4" style={{ color: darkMode ? '#ffffff' : '#111827' }}>Contact</h4>
              <ul className="space-y-2" style={{ color: darkMode ? '#9ca3af' : '#d1d5db' }}>
                <li>Smart Waste Segregation Project</li>
                <li>Final Year Project 2026</li>
                <li>AI and Computer Vision</li>
              </ul>
            </div>
          </div>

          <div className="border-t mt-8 pt-8 text-center" style={{ borderColor: darkMode ? '#1f2937' : '#374151' }}>
            <p className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#d1d5db' }}>
              2026 Smart Waste Segregation Project. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
