
import React, { useState, useEffect } from 'react';
import { Check, X, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import SocialLinksManager from '@/components/SocialLinksManager';

// Robust Inline Edit Component
const InlineEdit = ({ value, onSave, label, className = "", placeholder = "", multiline = false }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value || "");

  // Sync with external value when not editing
  useEffect(() => {
    if (!isEditing) {
      setEditValue(value || "");
    }
  }, [value, isEditing]);

  const handleSave = () => {
    if (editValue !== value) {
      onSave(editValue);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !multiline) handleSave();
    if (e.key === 'Escape') {
      setEditValue(value || "");
      setIsEditing(false);
    }
  };

  // Real-time update wrapper
  const handleChange = (val) => {
    setEditValue(val);
    // Optional: trigger debounced save here if we wanted real-time DB updates while typing
    // But for this component, we'll stick to save-on-blur/enter for the "commit" action
    // to prevent UI jumping, while the parent handles the actual DB save.
    // However, the prompt asked for "update in real-time as user types".
    // So we will call onSave with a debounce flag if the parent supports it.
    onSave(val, true); // true = isPartial/Debounced
  };

  if (isEditing) {
    return (
      <div className="flex items-start gap-2 w-full">
        {multiline ? (
          <textarea
            autoFocus
            value={editValue}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            rows={3}
            className="flex-1 bg-gray-800 border border-purple-500 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
          />
        ) : (
          <input
            autoFocus
            type="text"
            value={editValue}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="flex-1 bg-gray-800 border border-purple-500 rounded px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
          />
        )}
        <div className="flex flex-col gap-1">
          <Button size="sm" variant="ghost" onClick={handleSave} className="h-8 w-8 p-0 text-green-400 hover:text-green-300 hover:bg-green-900/20">
            <Check className="w-4 h-4" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => { setEditValue(value || ""); setIsEditing(false); }} className="h-8 w-8 p-0 text-red-400 hover:text-red-300 hover:bg-red-900/20">
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div 
      onClick={() => setIsEditing(true)}
      className={`group relative cursor-pointer hover:bg-gray-800/50 p-2 rounded transition-colors border border-transparent hover:border-gray-700 ${className}`}
    >
      <div className="flex justify-between items-start gap-2">
        <span className={`break-words ${value ? "text-white" : "text-gray-500 italic"}`}>
          {value || placeholder || `Click to set ${label}`}
        </span>
        <Edit2 className="w-3 h-3 text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity mt-1 flex-shrink-0" />
      </div>
    </div>
  );
};

export default function ContentEditor() {
  const { siteContent, updateSiteContent, contentLoading } = useAuth();
  const { toast } = useToast();

  if (contentLoading && !siteContent) {
    return <div className="p-4 text-center text-gray-400">Loading content...</div>;
  }

  if (!siteContent) {
    return <div className="p-4 text-center text-red-400">Error loading content. Please try refreshing.</div>;
  }

  const handleUpdateField = async (field, value, isDebounced = false) => {
    try {
      // Use 500ms debounce for typing updates
      await updateSiteContent({ [field]: value }, isDebounced ? 500 : 0);
      
      if (!isDebounced) {
        toast({
          title: "Saved",
          description: `${field} updated successfully`,
          duration: 2000
        });
      }
    } catch (error) {
      console.error("Update failed", error);
    }
  };

  const handleLinksChange = async (newLinks) => {
    await handleUpdateField('links', newLinks);
  };

  return (
    <div className="space-y-8">
      {/* Main Info Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-purple-400">General Information</h3>
        
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-400">Site Name (Browser Tab Title)</label>
          <InlineEdit 
            label="Site Name" 
            value={siteContent.siteName} 
            onSave={(val, debounced) => handleUpdateField('siteName', val, debounced)} 
            placeholder="My Social Hub"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-400">Main Title (Displayed on Page)</label>
          <div className="flex gap-4 items-start">
            <div className="flex-1">
              <InlineEdit 
                label="Main Title" 
                value={siteContent.mainTitle || siteContent.userName} 
                onSave={(val, debounced) => {
                  handleUpdateField('mainTitle', val, debounced);
                  handleUpdateField('userName', val, debounced); // Sync both
                }}
                className="text-xl font-bold"
                placeholder="Your Name"
              />
            </div>
            <div className="flex flex-col items-center gap-1">
              <input
                type="color"
                value={siteContent.mainTitleColor || '#ffffff'}
                onChange={(e) => handleUpdateField('mainTitleColor', e.target.value)}
                className="h-8 w-8 rounded cursor-pointer bg-transparent border-0 p-0"
                title="Title Color"
              />
              <span className="text-[10px] text-gray-500">Color</span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-400">Welcome Message / Subtitle</label>
          <div className="flex gap-4 items-start">
            <div className="flex-1">
              <InlineEdit 
                label="Welcome Text" 
                value={siteContent.welcomeText} 
                onSave={(val, debounced) => handleUpdateField('welcomeText', val, debounced)} 
                placeholder="Welcome to my page!"
                multiline={true}
              />
            </div>
            <div className="flex flex-col items-center gap-1">
              <input
                type="color"
                value={siteContent.welcomeTextColor || '#e5e7eb'}
                onChange={(e) => handleUpdateField('welcomeTextColor', e.target.value)}
                className="h-8 w-8 rounded cursor-pointer bg-transparent border-0 p-0"
                title="Text Color"
              />
              <span className="text-[10px] text-gray-500">Color</span>
            </div>
          </div>
        </div>
      </div>

      {/* Links Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-purple-400">Social Links</h3>
        <SocialLinksManager 
          links={siteContent.links || []} 
          onLinksChange={handleLinksChange} 
        />
      </div>
    </div>
  );
}
