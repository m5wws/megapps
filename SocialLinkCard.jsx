
import React, { useEffect, useRef, useState } from 'react';

const DiamondCursor = ({ color = '#10b981', trailColor = '#00ffff' }) => {
  const cursorRef = useRef(null);
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const mouseRef = useRef({ x: -100, y: -100 });
  const lastMouseRef = useRef({ x: -100, y: -100 });
  const [isHovering, setIsHovering] = useState(false);

  // Hide default cursor
  useEffect(() => {
    document.documentElement.style.cursor = 'none';
    document.body.style.cursor = 'none';
    
    // Override specific cursor rules
    const styleId = 'diamond-cursor-style';
    let styleEl = document.getElementById(styleId);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.innerHTML = `* { cursor: none !important; }`;

    return () => {
      document.documentElement.style.cursor = '';
      document.body.style.cursor = '';
      if (styleEl) styleEl.remove();
    };
  }, []);

  // Handle Mouse Movement & Hover Detection
  useEffect(() => {
    const onMouseMove = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
      
      // Update cursor visual position immediately for responsiveness
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) rotate(45deg) translate(-50%, -50%)`;
      }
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

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseover', onMouseOver);
    };
  }, []);

  // Canvas Trail Animation
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const createParticle = (x, y) => {
      particlesRef.current.push({
        x: x + (Math.random() - 0.5) * 5,
        y: y + (Math.random() - 0.5) * 5,
        vx: (Math.random() - 0.5) * 1,
        vy: (Math.random() - 0.5) * 1 + 0.5, // Slight downward drift
        size: Math.random() * 2 + 1,
        color: trailColor,
        life: 1.0,
        decay: 0.03 + Math.random() * 0.02
      });
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Spawn particles if mouse moved
      const dist = Math.hypot(
        mouseRef.current.x - lastMouseRef.current.x,
        mouseRef.current.y - lastMouseRef.current.y
      );

      if (dist > 2) {
        const count = Math.min(Math.floor(dist / 3), 3); 
        for (let i = 0; i < count; i++) {
          createParticle(mouseRef.current.x, mouseRef.current.y);
        }
      }
      lastMouseRef.current = { ...mouseRef.current };

      // Update and draw particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;
        p.size *= 0.95;

        if (p.life <= 0 || p.size < 0.1) {
          particlesRef.current.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.globalAlpha = 1.0;
      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [trailColor]);

  return (
    <>
      {/* Canvas for Trail */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-[9998]"
        style={{ mixBlendMode: 'screen' }}
      />

      {/* Diamond Cursor Visual */}
      <div 
        ref={cursorRef}
        className={`fixed top-0 left-0 pointer-events-none z-[9999] transition-all duration-100 ease-out flex items-center justify-center`}
        style={{ 
          width: '24px', 
          height: '24px',
          willChange: 'transform',
          // Initial off-screen position handled by ref logic
        }}
      >
        <div 
          className={`w-full h-full border-2 transition-all duration-200 ${
            isHovering 
              ? 'scale-125 bg-opacity-20 border-opacity-100' 
              : 'scale-100 bg-opacity-0 border-opacity-80'
          }`}
          style={{ 
            borderColor: color,
            backgroundColor: isHovering ? color : 'transparent',
            boxShadow: `0 0 10px ${color}`,
            transform: 'rotate(45deg)' // Diamond shape
          }}
        />
        {/* Center dot */}
        <div 
          className="absolute w-1 h-1 rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>
    </>
  );
};

export default DiamondCursor;
