
import { useState, useCallback, useRef } from 'react';
import pb from '@/lib/pocketbaseClient';
import { useToast } from '@/components/ui/use-toast';

export function useSiteContent() {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const { toast } = useToast();
  const debounceTimerRef = useRef(null);

  const fetchContent = useCallback(async (userId) => {
    if (!userId) return;
    
    setLoading(true);
    try {
      // Try to find existing content for this user
      const records = await pb.collection('siteContent').getList(1, 1, {
        filter: `userId = "${userId}"`,
        $autoCancel: false
      });

      if (records.items.length > 0) {
        setContent(records.items[0]);
      } else {
        // Create default content if none exists
        const defaultContent = {
          siteName: "My Social Hub",
          userName: "Welcome",
          links: [],
          userId: userId,
          fireflyEnabled: true,
          linkPageFirefliesEnabled: true,
          sparklerColor: '#00ffff',
          linkBackgroundColor: '#000000',
          linkTextColor: '#ffffff',
          linkBackgroundOpacity: 0.5,
          linksHidden: false
        };
        const newRecord = await pb.collection('siteContent').create(defaultContent, { $autoCancel: false });
        setContent(newRecord);
      }
      setError(null);
    } catch (err) {
      console.error('Error fetching site content:', err);
      setError(err);
      toast({
        title: "Error",
        description: "Failed to load site content",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const updateContent = useCallback(async (updates, debounceMs = 0) => {
    if (!content?.id) return;

    // Optimistic update for non-file fields
    const isFileUpdate = Object.values(updates).some(val => val instanceof File || val === null);
    if (!isFileUpdate) {
      setContent(prev => ({ ...prev, ...updates }));
    }

    const performUpdate = async () => {
      setSaving(true);
      try {
        const updatedRecord = await pb.collection('siteContent').update(content.id, updates, { $autoCancel: false });
        // Update with server response to ensure consistency (especially for file URLs)
        setContent(updatedRecord);
      } catch (err) {
        console.error('Error updating site content:', err);
        setError(err);
        toast({
          title: "Save Failed",
          description: "Could not save changes. Please try again.",
          variant: "destructive"
        });
      } finally {
        setSaving(false);
      }
    };

    if (debounceMs > 0 && !isFileUpdate) {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = setTimeout(performUpdate, debounceMs);
    } else {
      await performUpdate();
    }
  }, [content, toast]);

  return {
    content,
    loading,
    saving,
    error,
    fetchContent,
    updateContent,
    setContent
  };
}
