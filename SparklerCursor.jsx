
import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function LinksContainer({ children, className }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className={cn(
        // Minimal layout styling only - no visual container styles
        "relative z-10 w-full max-w-[500px] mx-auto flex flex-col gap-4",
        className
      )}
    >
      {children}
    </motion.div>
  );
}
