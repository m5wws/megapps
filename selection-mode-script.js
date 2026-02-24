
import React, { useEffect, useState, useRef } from 'react';

export default function GreenSparklerTrail() {
  const [sparkles, setSparkles] = useState([]);
  const lastPos = useRef({ x: 0, y: 0 });
  const requestRef = useRef();

  useEffect(() => {
    const handleMouseMove = (e) => {
      const { clientX, clientY } = e;
      
      // Only add sparkle if moved enough distance
      const dist = Math.hypot(clientX - lastPos.current.x, clientY - lastPos.current.y);
      if (dist > 5) {
        const newSparkle = {
          id: Date.now() + Math.random(),
          x: clientX,
          y: clientY,
          size: Math.random() * 4 + 2, // 2-6px
          createdAt: Date.now()
        };
        
        setSparkles(prev => [...prev, newSparkle]);
        lastPos.current = { x: clientX, y: clientY };
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const animate = () => {
      const now = Date.now();
      setSparkles(prev => prev.filter(sparkle => {
        const age = now - sparkle.createdAt;
        return age < 800; // 0.8 seconds lifetime
      }));
      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[9998] overflow-hidden">
      {sparkles.map(sparkle => {
        const age = Date.now() - sparkle.createdAt;
        const life = 1 - (age / 800); // 1 to 0
        
        return (
          <div
            key={sparkle.id}
            className="absolute rounded-full bg-green-500"
            style={{
              left: sparkle.x,
              top: sparkle.y,
              width: sparkle.size,
              height: sparkle.size,
              opacity: life,
              transform: `translate(-50%, -50%) scale(${life})`,
              boxShadow: `0 0 ${sparkle.size * 2}px rgba(34, 197, 94, ${life})`
            }}
          />
        );
      })}
    </div>
  );
}
