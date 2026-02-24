
import React, { useEffect, useRef } from 'react';

const FallingSparkles = ({ cursorPosition }) => {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const requestRef = useRef();
  const lastCursorRef = useRef(cursorPosition);

  // Configuration
  const config = {
    color: '#00FF00',
    gravity: 0.15,
    drag: 0.98,
    spawnRate: 2, // Particles per frame when moving
    fadeSpeed: 0.015,
    size: { min: 1, max: 3 },
    velocity: { x: 1, y: 1 }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const createParticle = (x, y) => {
      return {
        x,
        y,
        vx: (Math.random() - 0.5) * config.velocity.x * 2,
        vy: (Math.random() - 0.5) * config.velocity.y, // Initial slight upward/downward burst
        size: Math.random() * (config.size.max - config.size.min) + config.size.min,
        opacity: 1,
        life: 1
      };
    };

    const spawnParticles = (x, y) => {
      for (let i = 0; i < config.spawnRate; i++) {
        particlesRef.current.push(createParticle(x, y));
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Update and draw particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        
        // Physics
        p.vy += config.gravity;
        p.vx *= config.drag;
        p.x += p.vx;
        p.y += p.vy;
        
        // Fade out
        p.opacity -= config.fadeSpeed;
        
        if (p.opacity <= 0 || p.y > canvas.height) {
          particlesRef.current.splice(i, 1);
          continue;
        }

        // Draw
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = config.color;
        ctx.shadowBlur = 5;
        ctx.shadowColor = config.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      ctx.globalAlpha = 1;
      requestRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // Handle cursor movement spawning
  useEffect(() => {
    if (cursorPosition.x !== lastCursorRef.current.x || cursorPosition.y !== lastCursorRef.current.y) {
      // Spawn particles if cursor moved
      const dist = Math.hypot(
        cursorPosition.x - lastCursorRef.current.x,
        cursorPosition.y - lastCursorRef.current.y
      );
      
      // Only spawn if moved enough to avoid clutter when stationary
      if (dist > 2) {
        const count = Math.min(5, Math.ceil(dist / 5)); // Spawn more for faster movement
        for(let i=0; i<count; i++) {
           // Interpolate position for smoother trail
           const t = i / count;
           const x = lastCursorRef.current.x + (cursorPosition.x - lastCursorRef.current.x) * t;
           const y = lastCursorRef.current.y + (cursorPosition.y - lastCursorRef.current.y) * t;
           
           particlesRef.current.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            size: Math.random() * 2 + 1,
            opacity: 1
           });
        }
      }
      lastCursorRef.current = cursorPosition;
    }
  }, [cursorPosition]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[9998]"
      style={{ mixBlendMode: 'screen' }}
    />
  );
};

export default FallingSparkles;
