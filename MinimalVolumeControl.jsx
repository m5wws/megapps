
import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import SocialLinkCard from '@/components/SocialLinkCard';
import SettingsPanel from '@/components/SettingsPanel';
import BackgroundRenderer from '@/components/BackgroundRenderer';
import LinksContainer from '@/components/LinksContainer';
import PasswordModal from '@/components/PasswordModal';
import { useAuth } from '@/context/AuthContext';
import FireflyEffect from '@/components/FireflyEffect';

export default function HomePage({ settings, onSettingsChange }) {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const { isAuthenticated, siteContent } = useAuth();

  // Use pageBackground if available, otherwise fallback to backgroundImage
  const backgroundUrl = settings.pageBackground || settings.backgroundImage;

  const handleSettingsClick = () => {
    if (isAuthenticated) {
      setIsSettingsOpen(true);
    } else {
      setIsPasswordModalOpen(true);
    }
  };

  const handleLoginSuccess = () => {
    setIsPasswordModalOpen(false);
    setIsSettingsOpen(true);
  };

  // Use content from PocketBase if available, otherwise fallback to settings
  const displaySiteName = siteContent?.siteName || settings.userProfile.name;
  
  // Use welcomeText if available, otherwise fallback to bio
  const displayWelcomeText = siteContent?.welcomeText || settings.userProfile.bio;
  
  const displayLinks = siteContent?.links?.length > 0 ? siteContent.links : settings.socialLinks;
  
  // Firefly logic: Render if global enabled AND link page specific enabled
  const fireflyEnabled = (siteContent?.fireflyEnabled ?? true) && (siteContent?.linkPageFirefliesEnabled ?? true);

  // Check if links should be hidden
  const linksHidden = siteContent?.linksHidden === true;

  return (
    <>
      <Helmet>
        <title>{`${displaySiteName} - Social Hub`}</title>
        <meta name="description" content={displayWelcomeText} />
      </Helmet>

      <motion.div 
        className="min-h-screen relative overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        {/* Background Layer */}
        <BackgroundRenderer url={backgroundUrl} />

        {/* Firefly Effect Layer - Conditionally Rendered */}
        {fireflyEnabled && (
          <FireflyEffect 
            count={settings.fireflySettings?.count || 20}
            speed={settings.fireflySettings?.speed || 1}
            fireflyImage={settings.fireflySettings?.image}
            size={settings.fireflySettings?.size || 80}
          />
        )}

        {/* Main Content */}
        <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-20">
          {/* Logo Section - Always Visible */}
          {settings.logoImage && (
            <div className="flex items-center justify-center mb-8">
              <motion.div
                className="cursor-pointer group"
                onClick={handleSettingsClick}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <motion.img 
                  src={settings.logoImage}
                  alt="Profile"
                  className="object-contain drop-shadow-2xl transition-all duration-300"
                  style={{ 
                    width: `${settings.logoSize || 150}px`, 
                    height: `${settings.logoSize || 150}px` 
                  }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring" }}
                />
              </motion.div>
            </div>
          )}

          {/* Links Section - Conditionally Rendered */}
          {!linksHidden && (
            <LinksContainer>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="grid grid-cols-1 gap-4"
              >
                {displayLinks.map((link, index) => (
                  <motion.div
                    key={link.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                  >
                    <SocialLinkCard 
                      link={link} 
                      globalBackgroundColor={siteContent?.linkBackgroundColor}
                      globalTextColor={siteContent?.linkTextColor}
                      globalOpacity={siteContent?.linkBackgroundOpacity}
                    />
                  </motion.div>
                ))}
              </motion.div>
            </LinksContainer>
          )}
        </div>

        <PasswordModal 
          isOpen={isPasswordModalOpen}
          onClose={() => setIsPasswordModalOpen(false)}
          onSuccess={handleLoginSuccess}
        />

        <SettingsPanel
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          settings={settings}
          onSave={onSettingsChange}
        />
      </motion.div>
    </>
  );
}
