/**
 * =========================================================================
 * 👰🤵 DEMO EVENT CONFIGURATION (EVERAFTER SHOWCASE DEMO)
 * =========================================================================
 * 
 * Configured for Arman & Farah's Wedding Celebration Demo at Glasshouse at Seputeh.
 * All pages (Cover, Guestbook, Live Selfie Camera, Photobooth Studio,
 * Live Wall, and Admin Dashboard) automatically display these demo details.
 * 
 * =========================================================================
 */

export const EVENT_CONFIG = {
  // 1. Couple or Event Main Names
  title: 'Arman & Farah',

  // 2. Event Type / Subtitle (Displayed above the main couple name)
  eventType: {
    en: 'Wedding Celebration',
    ms: 'Majlis Perkahwinan',
  },

  // 3. Event Date
  date: {
    en: 'Saturday, 28 November 2026',
    ms: 'Sabtu, 28 November 2026',
    numeric: '28.11.2026',        // Used in photobooth strip taglines & stamps
  },

  // 4. Event Venue / Location
  venue: 'Glasshouse at Seputeh, Kuala Lumpur',

  // 5. Social Media Hashtag
  hashtag: '#ArmanFarahForever',

  // 5b. Cover Welcome Quote (Displayed on the main landing page)
  welcomeMessage: {
    en: 'We’re so thrilled to celebrate with you! Snap your favorite moments, strike a pose, and leave your sweetest wishes to make today’s memories last forever!',
    ms: 'Kami amat teruja meraikan hari bahagia ini bersama anda! Rakam momen terindah, bergaya di photobooth, dan titipkan ucapan paling manis buat kenangan abadi kami!',
  },

  // 6. Photobooth Studio Strip Customization
  photobooth: {
    coupleNames: 'Arman & Farah',
    date: '28.11.2026',
    tagline: 'golden memories & joyful laughs',
  },

  // 6b. Live Selfie Camera Customization (9:16 Story Frames & 30s Video)
  selfie: {
    // Default selected 9:16 frame when opening Selfie Camera:
    // 'wds01' | 'royal-lace' | 'editorial-vogue' | 'botanical-monogram' | 'retro-cam' | 'polaroid-chin' | 'none'
    defaultFrame: 'wds01',
    coupleNames: 'Arman & Farah',
    tagline: 'The Wedding of',
    date: '28 November 2026',
    badgeText: '',
    allowVideo: true,
  },

  // 7. Cover Photos (Saved in /public/assets/img/ folder)
  images: {
    // Couple portrait avatar (circular photo on front page cover)
    avatar: '/assets/img/arman-farah-welcome.webp',
    // Background venue image (full-bleed cinematic cover photo for Home & Live Wall)
    background: '/assets/img/arman-farah-venue.webp',
  },

  // 8. Supabase Cloud Database (With seamless, zero-config local demo fallback)
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
    // Scoped storage ID for this demo
    eventId: 'demo-arman-farah',
  },

  // 9. Google Drive Photo Storage (Optional in Demo Mode)
  googleDrive: {
    scriptUrl: process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL || '',
    folderUrl:
      process.env.NEXT_PUBLIC_GOOGLE_DRIVE_FOLDER_URL ||
      'https://drive.google.com/drive/folders/1OlUIOLCkdtwNU4cQTC_Z35bZzz4A37Hf?usp=drive_link',
  },

  // 10. Host Admin PIN (Default PIN for /admin moderation page)
  adminPin: '1234',

  // 11. Photo Upload Limit (Total allowed across Gallery, Selfie & Photobooth)
  photoUploadLimit: 500,

  // 12. Demo Showcase Mode Flag
  isDemoMode: true,

  // 13. Two-Stage Event Link Expiry (Disabled by default for permanent public demo showcase)
  expiry: {
    enabled: false,
    eventDateISO: '2026-11-28',
    uploadOpenDays: 30,
    viewOpenDays: 60,
  },
};
