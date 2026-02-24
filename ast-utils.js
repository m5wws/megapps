
import React, { useEffect, useRef } from 'react';

const SparklerCursor = ({ color = '#00ffff' }) => {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const mouseRef = useRef({ x: 0, y: 0 });
  const lastMouseRef = useRef({ x: 0, y: 0 });
  const colorRef = useRef(color);

  // Update ref when prop changes to avoid re-binding event listeners
  useEffect(() => {
    colorRef.current = color;
  }, [color]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
      
      // Spawn particles on move
      const dist = Math.hypot(
        mouseRef.current.x - lastMouseRef.current.x,
        mouseRef.current.y - lastMouseRef.current.y
      );

      if (dist > 2) {
        const count = Math.min(Math.floor(dist / 2), 5); // Limit spawn rate
        for (let i = 0; i < count; i++) {
          createParticle(mouseRef.current.x, mouseRef.current.y);
        }
      }
      lastMouseRef.current = { ...mouseRef.current };
    };

    const createParticle = (x, y) => {
      // If a specific color is provided (not default cyan), use it with slight variations
      // Otherwise use the rainbow mix
      let particleColor;
      
      if (colorRef.current && colorRef.current !== '#00ffff') {
        // Use selected color
        particleColor = colorRef.current;
      } else {
        // Default rainbow behavior
        const colors = ['#FFD700', '#FFA500', '#FF4500', '#00FFFF', '#FF69B4', '#FFFFFF'];
        particleColor = colors[Math.floor(Math.random() * colors.length)];
      }
      
      particlesRef.current.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2 + 1, // Slight downward drift
        size: Math.random() * 3 + 1,
        color: particleColor,
        life: 1.0,
        decay: 0.02 + Math.random() * 0.03
      });
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update and draw particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;
        p.size *= 0.95; // Shrink

        if (p.life <= 0 || p.size < 0.1) {
          particlesRef.current.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Add a glow effect
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
      }
      
      ctx.globalAlpha = 1.0;
      ctx.shadowBlur = 0;

      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', handleMouseMove);
    
    resizeCanvas();
    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[9999]"
      style={{ mixBlendMode: 'screen' }}
    />
  );
};

export default SparklerCursor;
