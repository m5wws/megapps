
import React from 'react';
import { motion } from 'framer-motion';
import { 
  Twitter, Facebook, Instagram, Linkedin, Github, 
  Youtube, Twitch, MessageCircle, Mail, Globe, 
  Music, Video, Camera, Heart, Star, Link 
} from 'lucide-react';
import { hexToRgba } from '@/lib/utils';

const iconMap = {
  Twitter, Facebook, Instagram, Linkedin, Github, 
  Youtube, Twitch, MessageCircle, Mail, Globe, 
  Music, Video, Camera, Heart, Star, Link
};

export default function SocialLinkCard({ 
  link, 
  globalBackgroundColor, 
  globalTextColor, 
  globalOpacity 
}) {
  const { name, url, icon, backgroundColor, textColor } = link;
  
  const IconComponent = iconMap[icon] || Link;

  // Determine effective styles
  // Priority: Individual link setting > Global setting > Default
  
  const effectiveBgColor = backgroundColor || globalBackgroundColor;
  const effectiveTextColor = textColor || globalTextColor || '#ffffff';
  const effectiveOpacity = globalOpacity !== undefined ? globalOpacity : 0.5;

  // Calculate background with opacity
  let finalBgStyle = {};
  
  if (effectiveBgColor) {
    // If it's a hex color, apply opacity
    if (effectiveBgColor.startsWith('#')) {
      finalBgStyle = {
        backgroundColor: hexToRgba(effectiveBgColor, effectiveOpacity),
        borderColor: hexToRgba(effectiveTextColor, 0.1)
      };
    } else {
      // Fallback for other color formats
      finalBgStyle = {
        backgroundColor: effectiveBgColor,
        opacity: effectiveOpacity
      };
    }
  } else {
    // Default gradient if no color set
    finalBgStyle = {
      background: `linear-gradient(135deg, rgba(168, 85, 247, ${effectiveOpacity * 0.4}), rgba(236, 72, 153, ${effectiveOpacity * 0.4}))`,
      borderColor: 'rgba(255,255,255,0.1)'
    };
  }

  const textStyle = { color: effectiveTextColor };
  const iconStyle = { color: effectiveTextColor };

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="relative group block"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div 
        className="relative rounded-2xl p-6 overflow-hidden border backdrop-blur-sm transition-colors duration-300"
        style={finalBgStyle}
      >
        <div className="relative z-10 flex items-center gap-4">
          <div 
            className="p-3 rounded-xl transition-all duration-300 bg-black/20 group-hover:bg-black/30"
          >
            <IconComponent className="w-6 h-6" style={iconStyle} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg" style={textStyle}>{name}</h3>
            <p className="text-sm truncate opacity-80" style={textStyle}>{url}</p>
          </div>
        </div>
      </div>
    </motion.a>
  );
}
