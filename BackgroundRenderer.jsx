
import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useToast } from '@/components/ui/use-toast';

const MusicContext = createContext();

export function MusicProvider({ children }) {
  const [volume, setVolume] = useLocalStorage('musicVolume', 50);
  const [musicLibrary, setMusicLibrary] = useLocalStorage('musicLibrary', []);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);
  const { toast } = useToast();

  // Initialize audio volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  // Delayed autoplay
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isPlaying && musicLibrary.length > 0 && !currentTrack) {
        playRandomTrack();
      }
    }, 1500); // 1.5s delay to ensure page is rendered and user interaction might have occurred (though modern browsers block unmuted autoplay)

    return () => clearTimeout(timer);
  }, [musicLibrary]); // Run when library loads

  const play = () => {
    if (audioRef.current && currentTrack) {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(err => {
          console.log("Playback prevented (likely browser policy):", err);
          setIsPlaying(false);
        });
    }
  };

  const pause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const addMusicTrack = (file) => {
    // Limit file size to prevent localStorage quota exceeded (approx 3MB limit for safety)
    if (file.size > 3 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Music files must be under 3MB for browser storage.",
        variant: "destructive"
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const newTrack = {
        id: Date.now().toString(),
        name: file.name.replace(/\.[^/.]+$/, ""), // Remove extension
        url: e.target.result
      };
      
      try {
        setMusicLibrary(prev => [...prev, newTrack]);
        toast({
          title: "Track Added",
          description: `${newTrack.name} added to library.`
        });
        
        // If it's the first track, set it as current
        if (musicLibrary.length === 0) {
          setCurrentTrack(newTrack);
        }
      } catch (error) {
        toast({
          title: "Storage Error",
          description: "Browser storage full. Try removing other tracks first.",
          variant: "destructive"
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const removeMusicTrack = (id) => {
    setMusicLibrary(prev => prev.filter(track => track.id !== id));
    if (currentTrack && currentTrack.id === id) {
      pause();
      setCurrentTrack(null);
    }
    toast({
      title: "Track Removed",
      description: "Music track removed from library."
    });
  };

  const playTrack = (track) => {
    setCurrentTrack(track);
    // React needs a moment to update the audio src before we can play
    setTimeout(() => play(), 50);
  };

  const playRandomTrack = () => {
    if (musicLibrary.length === 0) return;
    
    // Simple random selection
    const randomIndex = Math.floor(Math.random() * musicLibrary.length);
    const selectedTrack = musicLibrary[randomIndex];
    
    console.log("Playing random track:", selectedTrack.name);
    playTrack(selectedTrack);
  };

  return (
    <MusicContext.Provider value={{
      isPlaying,
      volume,
      setVolume,
      play,
      pause,
      musicLibrary,
      currentTrack,
      addMusicTrack,
      removeMusicTrack,
      playTrack,
      playRandomTrack
    }}>
      <audio
        ref={audioRef}
        src={currentTrack?.url}
        loop
        onEnded={playRandomTrack} // Auto-play next random track when finished
      />
      {children}
    </MusicContext.Provider>
  );
}

export function useGlobalMusicPlayer() {
  return useContext(MusicContext);
}
