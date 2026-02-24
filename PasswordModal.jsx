
import React, { useState } from 'react';
import { 
  Plus, Trash2, Edit2, Check, X, Link,
  Twitter, Facebook, Instagram, Linkedin, Github, 
  Youtube, Twitch, MessageCircle, Mail, Globe, 
  Music, Video, Camera, Heart, Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

const AVAILABLE_ICONS = [
  'Twitter', 'Facebook', 'Instagram', 'Linkedin', 'Github', 
  'Youtube', 'Twitch', 'MessageCircle', 'Mail', 'Globe',
  'Music', 'Video', 'Camera', 'Heart', 'Star'
];

const iconMap = {
  Twitter, Facebook, Instagram, Linkedin, Github, 
  Youtube, Twitch, MessageCircle, Mail, Globe, 
  Music, Video, Camera, Heart, Star, Link
};

export default function SocialLinksManager({ links, onLinksChange }) {
  const [newLink, setNewLink] = useState({ 
    name: '', 
    url: '', 
    icon: 'Link',
    backgroundColor: '#2d1b4e', // Default dark purple
    textColor: '#ffffff'
  });
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const { toast } = useToast();

  const handleAddLink = () => {
    if (!newLink.name || !newLink.url) {
      toast({
        title: "Missing Information",
        description: "Please fill in both name and URL",
        variant: "destructive"
      });
      return;
    }

    const link = {
      id: Date.now().toString(),
      ...newLink
    };

    onLinksChange([...links, link]);
    setNewLink({ 
      name: '', 
      url: '', 
      icon: 'Link',
      backgroundColor: '#2d1b4e',
      textColor: '#ffffff'
    });
    
    toast({
      title: "Link Added",
      description: `${newLink.name} has been added successfully`
    });
  };

  const handleDeleteLink = (id) => {
    onLinksChange(links.filter(link => link.id !== id));
    toast({
      title: "Link Removed",
      description: "Social link has been removed"
    });
  };

  const handleStartEdit = (link) => {
    setEditingId(link.id);
    setEditData({
      ...link,
      backgroundColor: link.backgroundColor || '#2d1b4e',
      textColor: link.textColor || '#ffffff'
    });
  };

  const handleSaveEdit = () => {
    onLinksChange(links.map(link => 
      link.id === editingId ? editData : link
    ));
    setEditingId(null);
    toast({
      title: "Link Updated",
      description: "Social link has been updated successfully"
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  return (
    <div className="space-y-4">
      <div className="bg-gray-800/50 rounded-lg p-4 space-y-3">
        <h4 className="text-white font-medium">Add New Link</h4>
        
        <div className="grid grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Link Name"
            value={newLink.name}
            onChange={(e) => setNewLink({ ...newLink, name: e.target.value })}
            className="bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-purple-500 focus:outline-none"
          />
          
          <select
            value={newLink.icon}
            onChange={(e) => setNewLink({ ...newLink, icon: e.target.value })}
            className="bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-purple-500 focus:outline-none"
          >
            {AVAILABLE_ICONS.map(icon => (
              <option key={icon} value={icon}>{icon}</option>
            ))}
          </select>
        </div>

        <input
          type="url"
          placeholder="https://example.com"
          value={newLink.url}
          onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
          className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-purple-500 focus:outline-none"
        />

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs text-gray-400">Background Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={newLink.backgroundColor}
                onChange={(e) => setNewLink({ ...newLink, backgroundColor: e.target.value })}
                className="h-8 w-8 rounded cursor-pointer bg-transparent border-0 p-0"
              />
              <span className="text-xs text-gray-400 font-mono">{newLink.backgroundColor}</span>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs text-gray-400">Text Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={newLink.textColor}
                onChange={(e) => setNewLink({ ...newLink, textColor: e.target.value })}
                className="h-8 w-8 rounded cursor-pointer bg-transparent border-0 p-0"
              />
              <span className="text-xs text-gray-400 font-mono">{newLink.textColor}</span>
            </div>
          </div>
        </div>

        <Button
          onClick={handleAddLink}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Link
        </Button>
      </div>

      <div className="space-y-2">
        <h4 className="text-white font-medium">Your Links</h4>
        
        {links.length === 0 ? (
          <p className="text-gray-400 text-sm">No links added yet</p>
        ) : (
          links.map(link => {
            const IconComponent = iconMap[link.icon] || Link;
            const isEditing = editingId === link.id;

            return (
              <div key={link.id} className="bg-gray-800/50 rounded-lg p-3">
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={editData.name}
                        onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                        className="bg-gray-700 text-white px-2 py-1 rounded text-sm border border-gray-600 focus:border-purple-500 focus:outline-none"
                      />
                      <select
                        value={editData.icon}
                        onChange={(e) => setEditData({ ...editData, icon: e.target.value })}
                        className="bg-gray-700 text-white px-2 py-1 rounded text-sm border border-gray-600 focus:border-purple-500 focus:outline-none"
                      >
                        {AVAILABLE_ICONS.map(icon => (
                          <option key={icon} value={icon}>{icon}</option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="url"
                      value={editData.url}
                      onChange={(e) => setEditData({ ...editData, url: e.target.value })}
                      className="w-full bg-gray-700 text-white px-2 py-1 rounded text-sm border border-gray-600 focus:border-purple-500 focus:outline-none"
                    />
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={editData.backgroundColor || '#2d1b4e'}
                          onChange={(e) => setEditData({ ...editData, backgroundColor: e.target.value })}
                          className="h-6 w-6 rounded cursor-pointer bg-transparent border-0 p-0"
                        />
                        <span className="text-xs text-gray-400">Bg Color</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={editData.textColor || '#ffffff'}
                          onChange={(e) => setEditData({ ...editData, textColor: e.target.value })}
                          className="h-6 w-6 rounded cursor-pointer bg-transparent border-0 p-0"
                        />
                        <span className="text-xs text-gray-400">Text Color</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        onClick={handleSaveEdit}
                        size="sm"
                        className="flex-1 bg-green-600 hover:bg-green-700"
                      >
                        <Check className="w-3 h-3 mr-1" />
                        Save
                      </Button>
                      <Button
                        onClick={handleCancelEdit}
                        size="sm"
                        variant="outline"
                        className="flex-1"
                      >
                        <X className="w-3 h-3 mr-1" />
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <div 
                      className="p-2 rounded-lg"
                      style={{ backgroundColor: link.backgroundColor || 'transparent' }}
                    >
                      <IconComponent 
                        className="w-5 h-5" 
                        style={{ color: link.textColor || '#a78bfa' }} 
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium">{link.name}</p>
                      <p className="text-gray-400 text-sm truncate">{link.url}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleStartEdit(link)}
                        className="p-1.5 text-blue-400 hover:bg-blue-400/10 rounded transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteLink(link.id)}
                        className="p-1.5 text-red-400 hover:bg-red-400/10 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
