
import React, { useEffect, useRef, useState } from 'react';

export default function CustomCursor({ customImage }) {
  const cursorRef = useRef(null);
  const followerRef = useRef(null);
  
  // Use refs for position to avoid re-renders on every mouse move
  const mousePos = useRef({ x: -100, y: -100 });
  const followerPos = useRef({ x: -100, y: -100 });
  
  const [isHovering, setIsHovering] = useState(false);

  // Handle Custom Image Cursor vs Default Animated Cursor
  useEffect(() => {
    if (customImage) {
      // If custom image is provided, use native CSS cursor
      // We inject a style tag to override any specific cursor:none rules (like on buttons)
      const styleId = 'custom-cursor-style';
      let styleEl = document.getElementById(styleId);
      
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = styleId;
        document.head.appendChild(styleEl);
      }

      // Center hotspot (16 16) assuming 32x32 image, or top-left if preferred. 
      // Using 16 16 for a "centered" feel which is common for custom pointers.
      const cursorCss = `url(${customImage}) 16 16, auto`;
      
      styleEl.innerHTML = `
        html, body, a, button, input, select, textarea, [role="button"], .cursor-pointer {
          cursor: ${cursorCss} !important;
        }
      `;
      
      return () => {
        // Cleanup style when component unmounts or image changes
        if (styleEl) {
          styleEl.remove();
        }
        // Reset inline styles just in case
        document.documentElement.style.cursor = '';
        document.body.style.cursor = '';
      };
    } else {
      // If no custom image, ensure we revert to "none" so our DOM cursor is visible
      // The index.css already handles this generally, but let's be safe
      document.documentElement.style.cursor = 'none';
      document.body.style.cursor = 'none';
      
      return () => {
        document.documentElement.style.cursor = '';
        document.body.style.cursor = '';
      };
    }
  }, [customImage]);

  // Logic for the animated DOM cursor (only runs if no custom image)
  useEffect(() => {
    if (customImage) return; // Skip if using custom image

    if (typeof window !== 'undefined') {
      mousePos.current = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      followerPos.current = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    }

    const onMouseMove = (e) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseOver = (e) => {
      const target = e.target;
      const isInteractive = 
        target.tagName === 'BUTTON' || 
        target.tagName === 'A' || 
        target.tagName === 'INPUT' || 
        target.tagName === 'TEXTAREA' ||
        target.closest('button') || 
        target.closest('a') || 
        target.closest('[role="button"]') ||
        target.closest('.cursor-pointer');

      setIsHovering(!!isInteractive);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseover', onMouseOver, { passive: true });

    let animationFrameId;

    const render = () => {
      if (!cursorRef.current || !followerRef.current) return;

      const lerpFactor = 0.15;
      
      followerPos.current.x += (mousePos.current.x - followerPos.current.x) * lerpFactor;
      followerPos.current.y += (mousePos.current.y - followerPos.current.y) * lerpFactor;

      cursorRef.current.style.transform = `translate3d(${mousePos.current.x}px, ${mousePos.current.y}px, 0) translate(-50%, -50%)`;
      followerRef.current.style.transform = `translate3d(${followerPos.current.x}px, ${followerPos.current.y}px, 0) translate(-50%, -50%)`;

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseover', onMouseOver);
      cancelAnimationFrame(animationFrameId);
    };
  }, [customImage]);

  // If custom image is set, we don't render the DOM elements
  if (customImage) return null;

  return (
    <>
      {/* Main Dot Cursor */}
      <div 
        ref={cursorRef}
        className={`fixed top-0 left-0 w-4 h-4 bg-purple-500 rounded-full pointer-events-none z-[9999] mix-blend-screen transition-all duration-200 ease-out ${
          isHovering ? 'scale-[2.5] opacity-80' : 'scale-100 opacity-100'
        }`}
        style={{ willChange: 'transform' }}
      />
      
      {/* Trailing Ring Cursor */}
      <div 
        ref={followerRef}
        className={`fixed top-0 left-0 w-8 h-8 border border-purple-400 rounded-full pointer-events-none z-[9998] transition-all duration-300 ease-out ${
          isHovering ? 'scale-[1.5] opacity-50 border-purple-300' : 'scale-100 opacity-30'
        }`}
        style={{ willChange: 'transform' }}
      />
    </>
  );
}
