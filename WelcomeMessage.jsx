
import React from 'react';
import { motion } from 'framer-motion';
import { Fingerprint } from 'lucide-react';
import FireflyEffect from '@/components/FireflyEffect';

export default function SplashPage({ onEnter, logoImage, fireflySettings, splashVideo, clickSound }) {
  
  const handleEnter = () => {
    if (clickSound) {
      try {
        const audio = new Audio(clickSound);
        audio.volume = 0.7;
        audio.play().catch(e => console.error("Audio play failed", e));
      } catch (error) {
        console.error("Error playing click sound:", error);
      }
    }
    onEnter();
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050505] cursor-pointer overflow-hidden"
      onClick={handleEnter}
      exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
    >
      {/* Video Background */}
      {splashVideo ? (
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover z-0 opacity-60"
        >
          <source src={splashVideo} type="video/mp4" />
        </video>
      ) : (
        /* Default Dark Gradient Background */
        <div className="absolute inset-0 bg-gradient-to-b from-black via-[#0a0a0a] to-[#111] opacity-90 z-0" />
      )}
      
      {/* Overlay to ensure text readability if video is bright */}
      <div className="absolute inset-0 bg-black/40 z-0" />

      {/* Firefly Effect Layer */}
      <FireflyEffect 
        count={fireflySettings?.count || 20}
        speed={fireflySettings?.speed || 1}
        fireflyImage={fireflySettings?.image}
      />

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="relative z-10 flex flex-col items-center gap-12"
      >
        {/* Minimal Logo Display - No Container */}
        <div className="relative group">
          {/* Subtle glow behind logo */}
          <div className="absolute -inset-8 bg-purple-500/10 rounded-full blur-3xl opacity-0 group-hover:opacity-40 transition-opacity duration-1000" />
          
          {logoImage ? (
            <img 
              src={logoImage} 
              alt="Site Logo" 
              className="w-32 h-32 md:w-40 md:h-40 object-contain drop-shadow-2xl relative z-10"
            />
          ) : (
            <Fingerprint className="w-24 h-24 md:w-32 md:h-32 text-white/90 drop-shadow-[0_0_15px_rgba(255,255,255,0.3)] relative z-10" />
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="text-center space-y-3"
        >
          <p className="text-xs md:text-sm text-gray-500 tracking-[0.5em] uppercase font-light animate-pulse">
            Click to Enter
          </p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
