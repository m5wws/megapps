
import React, { useEffect, useRef } from 'react';

const FireflyEffect = ({ count = 20, speed = 1, fireflyImage = null, size = 80 }) => {
  const containerRef = useRef(null);
  const firefliesRef = useRef([]);
  const mouseRef = useRef({ x: -1000, y: -1000 }); // Start off-screen
  const requestRef = useRef();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Initialize fireflies
    const initFireflies = () => {
      // Clear existing
      container.innerHTML = '';
      firefliesRef.current = [];

      for (let i = 0; i < count; i++) {
        const el = document.createElement('div');
        el.style.position = 'absolute';
        el.style.willChange = 'transform, opacity';
        el.style.pointerEvents = 'none';
        
        // Content
        if (fireflyImage) {
          const img = document.createElement('img');
          img.src = fireflyImage;
          img.style.width = `${size}px`;
          img.style.height = `${size}px`;
          img.style.objectFit = 'contain';
          img.style.opacity = '0.8';
          el.appendChild(img);
        } else {
          const dot = document.createElement('div');
          dot.className = 'w-2 h-2 bg-yellow-200 rounded-full shadow-[0_0_10px_2px_rgba(255,255,0,0.6)]';
          el.appendChild(dot);
        }

        container.appendChild(el);

        // Random initial state
        firefliesRef.current.push({
          el,
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          vx: (Math.random() - 0.5) * speed,
          vy: (Math.random() - 0.5) * speed,
          baseVx: (Math.random() - 0.5) * speed * 0.5, // Natural drift
          baseVy: (Math.random() - 0.5) * speed * 0.5,
          phase: Math.random() * Math.PI * 2,
          scale: 0.5 + Math.random() * 0.5
        });
      }
    };

    initFireflies();

    const handleMouseMove = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    const animate = (time) => {
      const detectionRadius = 150;
      const repulsionStrength = 0.5;
      const returnStrength = 0.02;

      firefliesRef.current.forEach(f => {
        // Calculate distance to mouse
        const dx = f.x - mouseRef.current.x;
        const dy = f.y - mouseRef.current.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Repulsion logic
        if (dist < detectionRadius) {
          const angle = Math.atan2(dy, dx);
          const force = (detectionRadius - dist) / detectionRadius;
          f.vx += Math.cos(angle) * force * repulsionStrength;
          f.vy += Math.sin(angle) * force * repulsionStrength;
        } else {
          // Return to natural movement
          f.vx += (f.baseVx - f.vx) * returnStrength;
          f.vy += (f.baseVy - f.vy) * returnStrength;
        }

        // Add some noise/wobble
        f.vx += (Math.random() - 0.5) * 0.05;
        f.vy += (Math.random() - 0.5) * 0.05;

        // Update position
        f.x += f.vx;
        f.y += f.vy;

        // Screen wrapping
        if (f.x < -100) f.x = window.innerWidth + 100;
        if (f.x > window.innerWidth + 100) f.x = -100;
        if (f.y < -100) f.y = window.innerHeight + 100;
        if (f.y > window.innerHeight + 100) f.y = -100;

        // Flicker effect
        const opacity = 0.4 + Math.sin(time * 0.002 + f.phase) * 0.4;
        
        // Apply transforms
        f.el.style.transform = `translate3d(${f.x}px, ${f.y}px, 0) scale(${f.scale})`;
        f.el.style.opacity = opacity;
      });

      requestRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMouseMove);
    requestRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(requestRef.current);
    };
  }, [count, speed, fireflyImage, size]);

  return (
    <div 
      ref={containerRef} 
      className="absolute inset-0 overflow-hidden pointer-events-none z-0"
    />
  );
};

export default React.memo(FireflyEffect);
