
import React, { useState, useEffect } from 'react';
import { Upload, Music, Image as ImageIcon, Link as LinkIcon, Star, MousePointer2, Trash2, Sparkles, Play, Pause, LogOut, Video, Volume2, Maximize, Edit3, Palette, Layout, Type, EyeOff, Eye } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/components/ui/use-toast';
import { useGlobalMusicPlayer } from '@/context/MusicContext';
import { useAuth } from '@/context/AuthContext';
import FireflyEffect from '@/components/FireflyEffect';
import BackgroundUpload from '@/components/BackgroundUpload';
import SocialLinksManager from '@/components/SocialLinksManager';
import pb from '@/lib/pocketbaseClient';

export default function SettingsPanel({ isOpen, onClose, settings, onSave }) {
  const [localSettings, setLocalSettings] = useState(settings);
  const { toast } = useToast();
  const { logout, siteContent, updateSiteContent, contentSaving } = useAuth();
  const { 
    musicLibrary, 
    addMusicTrack, 
    removeMusicTrack, 
    currentTrack, 
    playTrack, 
    isPlaying, 
    pause,
    play 
  } = useGlobalMusicPlayer();

  // Helper for auto-saving fields with debounce support
  const handleAutoSave = (field, value, debounceMs = 0) => {
    updateSiteContent({ [field]: value }, debounceMs);
  };

  const handleImageUpload = (e, key) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid File",
        description: "Please upload an image file",
        variant: "destructive"
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setLocalSettings(prev => {
        if (key === 'fireflyImage') {
          return {
            ...prev,
            fireflySettings: {
              ...prev.fireflySettings,
              image: event.target.result
            }
          };
        }
        return {
          ...prev,
          [key]: event.target.result
        };
      });
      if (key === 'logoImage') {
        onSave({ ...localSettings, [key]: event.target.result });
      }
      toast({
        title: "Image Updated",
        description: "Image has been uploaded successfully"
      });
    };
    reader.readAsDataURL(file);
  };

  const handleCursorUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Cursor image must be under 20MB",
        variant: "destructive"
      });
      return;
    }

    try {
      await updateSiteContent({ cursorImage: file });
      toast({
        title: "Cursor Updated",
        description: "Your custom cursor has been saved."
      });
    } catch (error) {
      toast({
        title: "Upload Failed",
        description: "Failed to upload cursor image.",
        variant: "destructive"
      });
    }
  };

  const handleRemoveCursor = async () => {
    try {
      await updateSiteContent({ cursorImage: null });
      toast({
        title: "Cursor Removed",
        description: "Restored default cursor."
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove cursor.",
        variant: "destructive"
      });
    }
  };

  const handleVideoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const newSettings = { ...localSettings, splashVideo: event.target.result };
      setLocalSettings(newSettings);
      onSave(newSettings);
    };
    reader.readAsDataURL(file);
  };

  const handleClickSoundUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const newSettings = { ...localSettings, clickSound: event.target.result };
      setLocalSettings(newSettings);
      onSave(newSettings);
    };
    reader.readAsDataURL(file);
  };

  const handleMusicUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('audio/')) {
      toast({
        title: "Invalid File",
        description: "Please upload an audio file",
        variant: "destructive"
      });
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Music files must be under 3MB",
        variant: "destructive"
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const newTrack = {
        id: Date.now().toString(),
        name: file.name.replace(/\.[^/.]+$/, ""),
        url: event.target.result,
        duration: 0 
      };
      addMusicTrack(newTrack);
      toast({
        title: "Track Added",
        description: `${newTrack.name} has been added to your library`
      });
    };
    reader.readAsDataURL(file);
  };

  const handleLogout = () => {
    logout();
    onClose();
  };

  const updateFireflySetting = (key, value) => {
    const newSettings = {
      ...localSettings,
      fireflySettings: {
        ...localSettings.fireflySettings,
        [key]: value
      }
    };
    setLocalSettings(newSettings);
    onSave(newSettings);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-900 border-gray-700 text-white max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="flex flex-row items-center justify-between pr-8">
          <div className="flex items-center gap-4">
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Customize Your Page
            </DialogTitle>
            {contentSaving && (
              <span className="text-xs text-purple-400 animate-pulse">Saving changes...</span>
            )}
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleLogout}
            className="text-gray-400 hover:text-red-400 hover:bg-red-900/10 gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </DialogHeader>

        <Tabs defaultValue="links" className="w-full">
          <TabsList className="grid w-full grid-cols-4 lg:grid-cols-9 bg-gray-800 h-auto p-1 gap-1">
            <TabsTrigger value="links" className="data-[state=active]:bg-purple-600 text-xs py-2">
              <LinkIcon className="w-3 h-3 mr-1" /> Links
            </TabsTrigger>
            <TabsTrigger value="text" className="data-[state=active]:bg-purple-600 text-xs py-2">
              <Type className="w-3 h-3 mr-1" /> Text
            </TabsTrigger>
            <TabsTrigger value="cursor" className="data-[state=active]:bg-purple-600 text-xs py-2">
              <MousePointer2 className="w-3 h-3 mr-1" /> Cursor
            </TabsTrigger>
            <TabsTrigger value="linkpage" className="data-[state=active]:bg-purple-600 text-xs py-2">
              <Layout className="w-3 h-3 mr-1" /> Style
            </TabsTrigger>
            <TabsTrigger value="effects" className="data-[state=active]:bg-purple-600 text-xs py-2">
              <Sparkles className="w-3 h-3 mr-1" /> Effects
            </TabsTrigger>
            <TabsTrigger value="branding" className="data-[state=active]:bg-purple-600 text-xs py-2">
              <Star className="w-3 h-3 mr-1" /> Brand
            </TabsTrigger>
            <TabsTrigger value="media" className="data-[state=active]:bg-purple-600 text-xs py-2">
              <Video className="w-3 h-3 mr-1" /> Media
            </TabsTrigger>
            <TabsTrigger value="background" className="data-[state=active]:bg-purple-600 text-xs py-2">
              <ImageIcon className="w-3 h-3 mr-1" /> Bg
            </TabsTrigger>
            <TabsTrigger value="music" className="data-[state=active]:bg-purple-600 text-xs py-2">
              <Music className="w-3 h-3 mr-1" /> Music
            </TabsTrigger>
          </TabsList>

          <TabsContent value="links" className="mt-4 space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-purple-400">Links Management</h3>
              
              {/* Hide Links Toggle */}
              <div className="flex items-center justify-between bg-gray-800 p-4 rounded-lg border border-gray-700 transition-colors hover:border-gray-600">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-full transition-colors ${siteContent?.linksHidden ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                    {siteContent?.linksHidden ? <EyeOff className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
                  </div>
                  <div className="space-y-1">
                    <label className="text-base font-medium text-white block">Hide All Links</label>
                    <p className="text-sm text-gray-400">
                      {siteContent?.linksHidden 
                        ? "Links are currently hidden from visitors" 
                        : "Links are visible to everyone"}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={siteContent?.linksHidden || false}
                  onCheckedChange={(val) => handleAutoSave('linksHidden', val)}
                  className="data-[state=checked]:bg-red-500 scale-110"
                />
              </div>

              {/* Social Links Manager */}
              <div className={`pt-2 transition-opacity duration-300 ${siteContent?.linksHidden ? 'opacity-50 pointer-events-none grayscale' : 'opacity-100'}`}>
                <SocialLinksManager 
                  links={siteContent?.links || []} 
                  onLinksChange={(newLinks) => handleAutoSave('links', newLinks)} 
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="text" className="mt-4 space-y-6">
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-purple-400">Text Content</h3>
              
              {/* Your Name Input */}
              <div className="space-y-3 bg-gray-800/50 p-4 rounded-lg border border-gray-700">
                <div className="flex justify-between items-center">
                  <label className="text-base font-medium text-gray-200">Your Name</label>
                  <span className="text-xs text-gray-500 font-mono">
                    {(siteContent?.userName || "").length} chars
                  </span>
                </div>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={siteContent?.userName || ""}
                    onChange={(e) => {
                      handleAutoSave('userName', e.target.value, 500); // 500ms debounce
                      handleAutoSave('mainTitle', e.target.value, 500); // Sync mainTitle
                    }}
                    placeholder="Enter your name"
                    className="flex-1 bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  />
                  <div className="flex flex-col items-center justify-center gap-1 bg-gray-900 p-2 rounded-lg border border-gray-600">
                    <input
                      type="color"
                      value={siteContent?.mainTitleColor || '#ffffff'}
                      onChange={(e) => handleAutoSave('mainTitleColor', e.target.value)}
                      className="h-8 w-8 rounded cursor-pointer bg-transparent border-0 p-0"
                      title="Name Color"
                    />
                  </div>
                </div>
              </div>

              {/* Welcome Message Input */}
              <div className="space-y-3 bg-gray-800/50 p-4 rounded-lg border border-gray-700">
                <div className="flex justify-between items-center">
                  <label className="text-base font-medium text-gray-200">Welcome Message</label>
                  <span className="text-xs text-gray-500 font-mono">
                    {(siteContent?.welcomeText || "").length} chars
                  </span>
                </div>
                <div className="flex gap-3 items-start">
                  <textarea
                    value={siteContent?.welcomeText || ""}
                    onChange={(e) => handleAutoSave('welcomeText', e.target.value, 500)} // 500ms debounce
                    placeholder="Enter a welcome message or bio"
                    rows={4}
                    className="flex-1 bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-base text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
                  />
                  <div className="flex flex-col items-center justify-center gap-1 bg-gray-900 p-2 rounded-lg border border-gray-600">
                    <input
                      type="color"
                      value={siteContent?.welcomeTextColor || '#e5e7eb'}
                      onChange={(e) => handleAutoSave('welcomeTextColor', e.target.value)}
                      className="h-8 w-8 rounded cursor-pointer bg-transparent border-0 p-0"
                      title="Text Color"
                    />
                  </div>
                </div>
              </div>

              {/* Site Name (Browser Tab) */}
              <div className="space-y-3 pt-4 border-t border-gray-800">
                <label className="text-sm font-medium text-gray-400">Browser Tab Title</label>
                <input
                  type="text"
                  value={siteContent?.siteName || ""}
                  onChange={(e) => handleAutoSave('siteName', e.target.value, 500)}
                  placeholder="My Social Hub"
                  className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
          </TabsContent>

          {/* Other tabs remain the same... */}
          <TabsContent value="cursor" className="mt-4 space-y-6">
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-purple-400">Custom Cursor</h3>
              
              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 space-y-6">
                <div className="flex items-start gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">Current Cursor</label>
                    <div className="w-24 h-24 bg-gray-900 rounded-lg border-2 border-dashed border-gray-600 flex items-center justify-center overflow-hidden relative group">
                      {siteContent?.cursorImage ? (
                        <img 
                          src={pb.files.getUrl(siteContent, siteContent.cursorImage)} 
                          alt="Custom Cursor" 
                          className="w-12 h-12 object-contain"
                        />
                      ) : (
                        <MousePointer2 className="w-8 h-8 text-gray-500" />
                      )}
                    </div>
                  </div>

                  <div className="flex-1 space-y-4">
                    <div className="space-y-2">
                      <h4 className="text-base font-medium text-white">Upload Custom Cursor</h4>
                      <p className="text-sm text-gray-400">
                        Upload a PNG, SVG, GIF, or WebP image to use as your custom cursor. 
                        Recommended size: 32x32px or 64x64px.
                      </p>
                    </div>

                    <div className="flex gap-3">
                      <label className="flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg cursor-pointer transition-colors text-white font-medium text-sm">
                        <Upload className="w-4 h-4" />
                        <span>Upload Image</span>
                        <input
                          type="file"
                          accept="image/png, image/gif, image/webp, image/svg+xml"
                          onChange={handleCursorUpload}
                          className="hidden"
                        />
                      </label>

                      {siteContent?.cursorImage && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={handleRemoveCursor}
                          className="gap-2"
                        >
                          <Trash2 className="w-4 h-4" />
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="linkpage" className="space-y-6 mt-4">
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-purple-400">Link Page Styling</h3>
              
              {/* Fireflies Toggle for Link Page */}
              <div className="flex items-center justify-between bg-gray-800 p-4 rounded-lg border border-gray-700">
                <div className="space-y-0.5">
                  <label className="text-base font-medium text-white">Link Page Fireflies</label>
                  <p className="text-sm text-gray-400">Show fireflies specifically on the link page area</p>
                </div>
                <Switch
                  checked={siteContent?.linkPageFirefliesEnabled ?? true}
                  onCheckedChange={(val) => handleAutoSave('linkPageFirefliesEnabled', val)}
                  className="data-[state=checked]:bg-purple-600"
                />
              </div>

              {/* Link Colors */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 space-y-3">
                  <label className="text-sm font-medium text-white">Link Background Color</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={siteContent?.linkBackgroundColor || '#000000'}
                      onChange={(e) => handleAutoSave('linkBackgroundColor', e.target.value)}
                      className="h-10 w-10 rounded cursor-pointer bg-transparent border-0 p-0"
                    />
                    <span className="text-sm text-gray-400 font-mono">
                      {siteContent?.linkBackgroundColor || '#000000'}
                    </span>
                  </div>
                </div>

                <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 space-y-3">
                  <label className="text-sm font-medium text-white">Link Text Color</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={siteContent?.linkTextColor || '#ffffff'}
                      onChange={(e) => handleAutoSave('linkTextColor', e.target.value)}
                      className="h-10 w-10 rounded cursor-pointer bg-transparent border-0 p-0"
                    />
                    <span className="text-sm text-gray-400 font-mono">
                      {siteContent?.linkTextColor || '#ffffff'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Opacity Slider */}
              <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 space-y-4">
                <div className="flex justify-between">
                  <label className="text-sm font-medium text-white">Link Background Opacity</label>
                  <span className="text-sm text-gray-400">
                    {Math.round((siteContent?.linkBackgroundOpacity ?? 0.5) * 100)}%
                  </span>
                </div>
                <Slider
                  value={[(siteContent?.linkBackgroundOpacity ?? 0.5) * 100]}
                  onValueChange={(val) => handleAutoSave('linkBackgroundOpacity', val[0] / 100)}
                  min={0}
                  max={100}
                  step={1}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="effects" className="space-y-6 mt-4">
            {/* Firefly Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-purple-400 flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Global Firefly Settings
              </h3>
              
              <div className="relative h-40 bg-black rounded-lg overflow-hidden border border-gray-700 mb-4">
                <div className="absolute inset-0 flex items-center justify-center text-gray-500 z-10">
                  Preview
                </div>
                <FireflyEffect 
                  count={localSettings.fireflySettings?.count || 20}
                  speed={localSettings.fireflySettings?.speed || 1}
                  fireflyImage={localSettings.fireflySettings?.image}
                  size={localSettings.fireflySettings?.size || 80}
                />
              </div>

              <div className="flex items-center justify-between bg-gray-800 p-4 rounded-lg border border-gray-700">
                <div className="space-y-0.5">
                  <label className="text-base font-medium text-white">Master Firefly Toggle</label>
                  <p className="text-sm text-gray-400">Enable/Disable fireflies globally</p>
                </div>
                <Switch
                  checked={siteContent?.fireflyEnabled ?? true}
                  onCheckedChange={(val) => handleAutoSave('fireflyEnabled', val)}
                  className="data-[state=checked]:bg-purple-600"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="text-sm font-medium text-gray-300">Count</label>
                  <span className="text-sm text-gray-400">{localSettings.fireflySettings?.count || 20}</span>
                </div>
                <Slider
                  value={[localSettings.fireflySettings?.count || 20]}
                  onValueChange={(val) => updateFireflySetting('count', val[0])}
                  min={5}
                  max={100}
                  step={1}
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="text-sm font-medium text-gray-300">Speed</label>
                  <span className="text-sm text-gray-400">{localSettings.fireflySettings?.speed || 1}x</span>
                </div>
                <Slider
                  value={[localSettings.fireflySettings?.speed || 1]}
                  onValueChange={(val) => updateFireflySetting('speed', val[0])}
                  min={0.5}
                  max={3}
                  step={0.1}
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="text-sm font-medium text-gray-300">Firefly Image Size</label>
                  <span className="text-sm text-gray-400">{localSettings.fireflySettings?.size || 80}px</span>
                </div>
                <Slider
                  value={[localSettings.fireflySettings?.size || 80]}
                  onValueChange={(val) => updateFireflySetting('size', val[0])}
                  min={20}
                  max={150}
                  step={5}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">Firefly Image</label>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-800 rounded border border-gray-700 flex items-center justify-center overflow-hidden">
                    {localSettings.fireflySettings?.image ? (
                      <img src={localSettings.fireflySettings.image} alt="Firefly" className="w-8 h-8 object-contain" />
                    ) : (
                      <div className="w-2 h-2 bg-yellow-200 rounded-full shadow-[0_0_10px_2px_rgba(255,255,0,0.6)]" />
                    )}
                  </div>
                  <label className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg cursor-pointer transition-colors border border-gray-600 hover:border-purple-500 text-sm">
                    <Upload className="w-4 h-4" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/png, image/gif"
                      onChange={(e) => handleImageUpload(e, 'fireflyImage')}
                      className="hidden"
                    />
                  </label>
                  {localSettings.fireflySettings?.image && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => updateFireflySetting('image', null)}
                      className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Sparkler Section */}
            <div className="space-y-4 pt-6 border-t border-gray-700">
              <h3 className="text-lg font-medium text-purple-400 flex items-center gap-2">
                <Palette className="w-5 h-5" />
                Sparkler & Falling Effects
              </h3>
              
              <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-base font-medium text-white">Effect Color</label>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-400 font-mono">
                      {siteContent?.sparklerColor || '#00ffff'}
                    </span>
                    <input
                      type="color"
                      value={siteContent?.sparklerColor || '#00ffff'}
                      onChange={(e) => handleAutoSave('sparklerColor', e.target.value)}
                      className="h-10 w-10 rounded cursor-pointer bg-transparent border-0 p-0"
                    />
                  </div>
                </div>
                <p className="text-sm text-gray-400">
                  Controls the color for the cursor trail and falling sparkles.
                </p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="branding" className="space-y-6 mt-4">
            {/* Logo Section */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-300">
                Splash Page Logo
              </label>
              
              {localSettings.logoImage && (
                <div className="relative w-32 h-32 mx-auto rounded-full overflow-hidden border-2 border-purple-500">
                  <img
                    src={localSettings.logoImage}
                    alt="Logo preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <label className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg cursor-pointer transition-colors border-2 border-dashed border-gray-600 hover:border-purple-500">
                <Upload className="w-5 h-5" />
                <span>Upload Logo Image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, 'logoImage')}
                  className="hidden"
                />
              </label>
            </div>

            {/* Logo Size Slider */}
            <div className="space-y-4 pt-4 border-t border-gray-800">
              <div className="flex items-center gap-2 text-purple-400">
                <Maximize className="w-4 h-4" />
                <h3 className="text-sm font-semibold uppercase tracking-wider">Logo Size</h3>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="text-sm font-medium text-gray-300">Size (px)</label>
                  <span className="text-xs text-gray-400">{localSettings.logoSize ?? 150}px</span>
                </div>
                <Slider
                  value={[localSettings.logoSize ?? 150]}
                  onValueChange={(val) => {
                    const newSettings = { ...localSettings, logoSize: val[0] };
                    setLocalSettings(newSettings);
                    onSave(newSettings);
                  }}
                  min={50}
                  max={300}
                  step={10}
                  className="py-2"
                />
              </div>
            </div>

            {/* Custom Cursor Section */}
            <div className="space-y-3 pt-4 border-t border-gray-800">
              <label className="block text-sm font-medium text-gray-300">
                Custom Cursor
              </label>
              
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gray-800 rounded-lg flex items-center justify-center border border-gray-700 overflow-hidden">
                  {localSettings.customCursorImage ? (
                    <img 
                      src={localSettings.customCursorImage} 
                      alt="Cursor preview" 
                      className="w-8 h-8 object-contain"
                    />
                  ) : (
                    <MousePointer2 className="w-6 h-6 text-gray-500" />
                  )}
                </div>
                
                <div className="flex-1 space-y-2">
                  <label className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg cursor-pointer transition-colors border border-gray-600 hover:border-purple-500 text-sm">
                    <Upload className="w-4 h-4" />
                    <span>Upload Cursor (Max 500KB)</span>
                    <input
                      type="file"
                      accept="image/png, image/jpeg, image/gif, image/svg+xml"
                      onChange={handleCursorUpload}
                      className="hidden"
                    />
                  </label>
                  
                  {localSettings.customCursorImage && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const newSettings = { ...localSettings, customCursorImage: null };
                        setLocalSettings(newSettings);
                        onSave(newSettings);
                      }}
                      className="w-full text-red-400 hover:text-red-300 hover:bg-red-900/20"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Reset to Default
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="media" className="space-y-6 mt-4">
            {/* Splash Video Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-gray-300">
                  Splash Page Video
                </label>
                {localSettings.splashVideo && (
                  <span className="text-xs text-green-400 flex items-center gap-1">
                    <Video className="w-3 h-3" /> Video Active
                  </span>
                )}
              </div>
              
              <div className="flex gap-3">
                <label className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg cursor-pointer transition-colors border border-gray-600 hover:border-purple-500">
                  <Upload className="w-4 h-4" />
                  <span>Upload MP4 Video (Max 4MB)</span>
                  <input
                    type="file"
                    accept="video/mp4"
                    onChange={handleVideoUpload}
                    className="hidden"
                  />
                </label>
                
                {localSettings.splashVideo && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const newSettings = { ...localSettings, splashVideo: null };
                      setLocalSettings(newSettings);
                      onSave(newSettings);
                    }}
                    className="h-full aspect-square text-red-400 hover:bg-red-900/20"
                  >
                    <Trash2 className="w-5 h-5" />
                  </Button>
                )}
              </div>
            </div>

            {/* Click Sound Section */}
            <div className="space-y-3 pt-4 border-t border-gray-800">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-gray-300">
                  Enter Click Sound
                </label>
                {localSettings.clickSound && (
                  <span className="text-xs text-green-400 flex items-center gap-1">
                    <Volume2 className="w-3 h-3" /> Sound Active
                  </span>
                )}
              </div>
              
              <div className="flex gap-3">
                <label className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg cursor-pointer transition-colors border border-gray-600 hover:border-purple-500">
                  <Upload className="w-4 h-4" />
                  <span>Upload Sound (MP3/WAV)</span>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleClickSoundUpload}
                    className="hidden"
                  />
                </label>
                
                {localSettings.clickSound && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const newSettings = { ...localSettings, clickSound: null };
                      setLocalSettings(newSettings);
                      onSave(newSettings);
                    }}
                    className="h-full aspect-square text-red-400 hover:bg-red-900/20"
                  >
                    <Trash2 className="w-5 h-5" />
                  </Button>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="background" className="space-y-4 mt-4">
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-300">
                Page Background
              </label>
              <p className="text-xs text-gray-400 mb-2">
                Upload an image or video to set as your page background.
              </p>
              
              <BackgroundUpload 
                currentBackground={localSettings.pageBackground || localSettings.backgroundImage}
                onBackgroundChange={(url) => {
                  const newSettings = {
                    ...localSettings,
                    pageBackground: url,
                    backgroundImage: url
                  };
                  setLocalSettings(newSettings);
                  onSave(newSettings);
                }}
              />
            </div>
          </TabsContent>

          <TabsContent value="music" className="space-y-4 mt-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="block text-sm font-medium text-gray-300">
                  Music Library ({musicLibrary.length})
                </label>
                <label className="flex items-center gap-2 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 rounded-md cursor-pointer transition-colors text-xs font-medium">
                  <Upload className="w-3 h-3" />
                  <span>Add Track</span>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleMusicUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden max-h-60 overflow-y-auto">
                {musicLibrary.length === 0 ? (
                  <div className="p-8 text-center text-gray-500 text-sm">
                    No tracks in library. Upload some music!
                  </div>
                ) : (
                  <div className="divide-y divide-gray-700">
                    {musicLibrary.map((track) => {
                      const isCurrent = currentTrack?.id === track.id;
                      return (
                        <div 
                          key={track.id} 
                          className={`p-3 flex items-center justify-between hover:bg-gray-700/50 transition-colors ${isCurrent ? 'bg-purple-900/20' : ''}`}
                        >
                          <div className="flex items-center gap-3 overflow-hidden">
                            <button
                              onClick={() => {
                                if (isCurrent) {
                                  isPlaying ? pause() : play();
                                } else {
                                  playTrack(track);
                                }
                              }}
                              className={`p-2 rounded-full ${isCurrent ? 'bg-purple-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                            >
                              {isCurrent && isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                            </button>
                            <span className={`text-sm truncate ${isCurrent ? 'text-purple-300 font-medium' : 'text-gray-300'}`}>
                              {track.name}
                            </span>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeMusicTrack(track.id)}
                            className="text-gray-500 hover:text-red-400 hover:bg-red-900/10 h-8 w-8"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-400">
                Supported formats: MP3, WAV, OGG. Max 3MB per file.
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
