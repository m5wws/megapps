
import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useAuth } from '@/context/AuthContext';
import { Loader2 } from 'lucide-react';

export default function PasswordModal({ isOpen, onClose, onSuccess }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const inputRef = useRef(null);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 100);
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password) return;

    setIsLoading(true);
    setError(false);

    const success = await login(password);
    
    setIsLoading(false);

    if (success) {
      setPassword('');
      onSuccess();
    } else {
      setError(true);
      setPassword(''); // Clear password on error
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isLoading && onClose()}>
      <DialogContent className="bg-transparent border-none shadow-none p-0 w-auto max-w-xs mx-auto flex justify-center items-center outline-none">
        <form onSubmit={handleSubmit} className="w-64 relative">
          <input
            ref={inputRef}
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(false);
            }}
            disabled={isLoading}
            className={`w-full bg-transparent border-b-2 text-center text-white text-xl py-2 focus:outline-none transition-colors placeholder-transparent ${
              error 
                ? 'border-red-500/50 text-red-200' 
                : 'border-white/10 focus:border-white/40'
            } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            autoComplete="off"
          />
          {isLoading && (
            <div className="absolute right-0 top-2">
              <Loader2 className="h-5 w-5 animate-spin text-white/50" />
            </div>
          )}
          {error && (
            <p className="text-red-400 text-xs text-center mt-2 absolute w-full">
              Incorrect password
            </p>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}
