
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from '@/components/ui/use-toast';
import apiServerClient from '@/lib/apiServerClient';
import pb from '@/lib/pocketbaseClient';
import { useSiteContent } from '@/hooks/useSiteContent';

const AuthContext = createContext();

const SESSION_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const { toast } = useToast();
  
  // Integrate site content management
  const { 
    content: siteContent, 
    loading: contentLoading, 
    saving: contentSaving,
    fetchContent, 
    updateContent: updateSiteContent 
  } = useSiteContent();

  useEffect(() => {
    checkAuthStatus();
  }, []);

  // Fetch content when user is authenticated
  useEffect(() => {
    if (isAuthenticated && pb.authStore.model?.id) {
      fetchContent(pb.authStore.model.id);
    }
  }, [isAuthenticated, fetchContent]);

  const checkAuthStatus = () => {
    // Check PocketBase auth store first
    if (pb.authStore.isValid) {
      setIsAuthenticated(true);
      setUser(pb.authStore.model);
      return;
    }

    // Fallback to local session for the password-based access (legacy/simple auth)
    const session = localStorage.getItem('auth_session');
    if (session) {
      const { expiry } = JSON.parse(session);
      if (new Date().getTime() < expiry) {
        setIsAuthenticated(true);
      } else {
        logout(false); // Expired
      }
    }
  };

  const login = async (password) => {
    try {
      const response = await apiServerClient.fetch('/auth/validate-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      
      if (data.success) {
        const expiry = new Date().getTime() + SESSION_DURATION;
        localStorage.setItem('auth_session', JSON.stringify({ expiry }));
        setIsAuthenticated(true);
        
        toast({
          title: "Access Granted",
          description: "Welcome back to settings.",
        });
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error("Login error:", error);
      toast({
        title: "Authentication Error",
        description: "Could not verify password. Please try again.",
        variant: "destructive"
      });
      return false;
    }
  };

  const logout = (showToast = true) => {
    localStorage.removeItem('auth_session');
    pb.authStore.clear();
    setIsAuthenticated(false);
    setUser(null);
    if (showToast) {
      toast({
        title: "Logged Out",
        description: "Settings session ended.",
      });
    }
  };

  return (
    <AuthContext.Provider value={{ 
      isAuthenticated, 
      user, 
      login, 
      logout,
      siteContent,
      contentLoading,
      contentSaving,
      updateSiteContent
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
