
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function BackgroundRenderer({ url }) {
  const [isVideo, setIsVideo] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!url) {
      setIsVideo(false);
      return;
    }

    // Check if it's a video based on data URL MIME type or file extension
    const isVideoUrl = url.startsWith('data:video') || url.match(/\.(mp4|webm|ogg|mov)$/i);
    setIsVideo(!!isVideoUrl);
    setIsLoaded(false); // Reset load state when URL changes
  }, [url]);

  if (!url) return null;

  return (
    <div className="fixed inset-0 w-screen h-screen -z-10 overflow-hidden bg-black">
      <AnimatePresence mode="wait">
        <motion.div
          key={url}
          initial={{ opacity: 0 }}
          animate={{ opacity: isLoaded ? 1 : 0 }}
          transition={{ duration: 1.5 }}
          className="absolute inset-0 w-full h-full"
        >
          {isVideo ? (
            <video
              src={url}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover"
              onLoadedData={() => setIsLoaded(true)}
            />
          ) : (
            <img
              src={url}
              alt="Page Background"
              className="absolute inset-0 w-full h-full object-cover"
              onLoad={() => setIsLoaded(true)}
            />
          )}
          
          {/* Overlay to ensure text readability - slightly darker now that container is gone */}
          <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
