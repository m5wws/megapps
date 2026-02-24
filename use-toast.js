
import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { useGlobalMusicPlayer } from '@/context/MusicContext';
import { motion } from 'framer-motion';

export default function MinimalVolumeControl() {
  const { volume, setVolume } = useGlobalMusicPlayer();
  const [isHovered, setIsHovered] = React.useState(false);

  return (
    <motion.div 
      className="fixed top-6 right-6 z-50 flex items-center gap-3"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.div 
        className="flex items-center gap-3"
        animate={{ 
          width: isHovered ? '140px' : '40px',
          transition: { duration: 0.3, ease: "circOut" }
        }}
      >
        <button 
          onClick={() => setVolume(volume === 0 ? 50 : 0)}
          className="flex-shrink-0 w-6 h-6 flex items-center justify-center ml-1 transition-transform active:scale-95"
          style={{ color: '#00FF00' }}
        >
          {volume === 0 ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
        </button>
        
        <div className={`flex-1 pr-2 ${isHovered ? 'opacity-100' : 'opacity-0 hidden'} transition-opacity duration-200`}>
          <Slider
            value={[volume]}
            onValueChange={(val) => setVolume(val[0])}
            max={100}
            step={1}
            className="w-full"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
