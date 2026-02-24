import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import HomePage from '@/pages/HomePage';
import SplashPage from '@/pages/SplashPage';
import MinimalVolumeControl from '@/components/MinimalVolumeControl';
import { Toaster } from '@/components/ui/toaster';
import { MusicProvider, useGlobalMusicPlayer } from '@/context/MusicContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import pb from '@/lib/pocketbaseClient';
import GreenCircleCursor from '@/components/GreenCircleCursor.jsx';
import FallingSparkles from '@/components/FallingSparkles.jsx';

const DEFAULT_SETTINGS = {
  backgroundImage: 'https://images.unsplash.com/photo-1529981089691-edbf2d2fec02',
  pageBackground: 'https://images.unsplash.com/photo-1529981089691-edbf2d2fec02', // Initialize with same default
  logoImage: null,
  customCursorImage: null,
  splashVideo: null,
  clickSound: null,
  logoSize: 150, // Default logo size in pixels
  fireflySettings: {
    count: 20,
    speed: 1,
    image: null,
    size: 80 // Default firefly image size
  },
  
  
  userProfile: {
    name: 'Your Name',
    bio: 'Welcome to my social hub! Connect with me on your favorite platform.'
  }
};

function AppContent() {
  const [hasEntered, setHasEntered] = useState(false);
  const [savedSettings, setSavedSettings] = useLocalStorage('pageSettings', DEFAULT_SETTINGS);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const { playRandomTrack } = useGlobalMusicPlayer();
  const { siteContent } = useAuth();

  // Merge saved settings with defaults to ensure new keys (like logoSize) exist
  const settings = { ...DEFAULT_SETTINGS, ...savedSettings };

  const handleEnter = () => {
    setHasEntered(true);
    // Trigger random music selection and playback on entry
    playRandomTrack();
  };

  // Track cursor position globally for sparkles
  useEffect(() => {
    const handleMouseMove = (e) => {
      setCursorPosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Apply custom cursor from PocketBase if available
  const hasCustomImage = !!siteContent?.cursorImage;

  useEffect(() => {
    if (hasCustomImage) {
      const cursorUrl = pb.files.getUrl(siteContent, siteContent.cursorImage);
      document.documentElement.style.cursor = `url('${cursorUrl}'), auto`;
      document.body.style.cursor = `url('${cursorUrl}'), auto`;
      
      const styleId = 'custom-cursor-style';
      let styleEl = document.getElementById(styleId);
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = styleId;
        document.head.appendChild(styleEl);
      }
      styleEl.innerHTML = `
        *, *::before, *::after {
          cursor: url('${cursorUrl}'), auto !important;
        }
        a, button, [role="button"], input, select, textarea {
          cursor: url('${cursorUrl}'), pointer !important;
        }
      `;
    } else {
      // If no custom image, GreenCircleCursor will handle hiding the cursor
      // We just need to clean up any custom image styles
      document.documentElement.style.cursor = '';
      document.body.style.cursor = '';
      const styleEl = document.getElementById('custom-cursor-style');
      if (styleEl) styleEl.remove();
    }
  }, [hasCustomImage, siteContent]);

  return (
    <>
      {/* Only show Green Cursor effects if NO custom image is uploaded */}
      {!hasCustomImage && (
        <>
          <GreenCircleCursor />
          <FallingSparkles cursorPosition={cursorPosition} />
        </>
      )}
      
      <MinimalVolumeControl />
      
      <AnimatePresence mode="wait">
        {!hasEntered ? (
          <SplashPage 
            key="splash" 
            onEnter={handleEnter} 
            logoImage={settings.logoImage}
            fireflySettings={settings.fireflySettings}
            splashVideo={settings.splashVideo}
            clickSound={settings.clickSound}
          />
        ) : (
          <HomePage 
            key="home" 
            settings={settings} 
            onSettingsChange={setSavedSettings} 
          />
        )}
      </AnimatePresence>
      
      <Toaster />
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <MusicProvider>
        <AppContent />
      </MusicProvider>
    </AuthProvider>
  );
}

export default App;