'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, Calendar, MapPin, Clock, Lock } from 'lucide-react';
import { useEventExpiry, formatExpiryDate } from '@/lib/expiry';
import { useLanguage, LanguageToggle } from '@/lib/i18n';
import { EVENT_CONFIG } from '@/config/eventConfig';
import { getAssetPath } from '@/lib/assets';

export default function ExpiryGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const expiry = useEventExpiry();
  const { language, t } = useLanguage();

  // Host Admin route (/admin) always remains accessible with PIN so hosts can access backups / GDrive link
  const isAdminRoute = pathname?.startsWith('/admin');

  if (!expiry.enabled || expiry.isViewAllowed || isAdminRoute) {
    return <>{children}</>;
  }

  const bgImage = getAssetPath(EVENT_CONFIG.images.background);
  const avatarImage = getAssetPath(EVENT_CONFIG.images.avatar);
  const closedDateStr = formatExpiryDate(expiry.viewClosesAt, language);

  return (
    <div className="relative w-full min-h-screen min-h-[100dvh] flex flex-col justify-between overflow-x-hidden bg-[#181310] text-white">
      {/* Cinematic Background */}
      <div className="fixed inset-0 w-full h-full pointer-events-none overflow-hidden z-0 gpu-layer">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={bgImage}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-center scale-105 opacity-50 blur-[2px]"
          loading="eager"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/65 to-black/90" />
      </div>

      {/* Top Bar */}
      <header className="relative z-20 w-full max-w-5xl mx-auto px-5 py-4 flex items-center justify-between">
        <span className="text-xs font-medium tracking-widest uppercase text-champagne-200 bg-black/40 backdrop-blur-md px-3.5 py-1 rounded-full border border-white/15">
          {t.hashtag}
        </span>
        <LanguageToggle />
      </header>

      {/* Main Expired Card */}
      <main className="relative z-10 w-full max-w-md mx-auto px-5 py-8 my-auto flex flex-col items-center text-center animate-fade-in">
        <div className="relative mb-5">
          <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-white/85 shadow-[0_15px_35px_rgba(0,0,0,0.5)] ring-4 ring-champagne-400/30 bg-warm-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={avatarImage}
              alt={EVENT_CONFIG.title}
              className="w-full h-full object-cover object-[center_35%]"
            />
          </div>
          <div className="absolute -bottom-2 -right-1 w-8 h-8 rounded-full bg-champagne-500 text-white flex items-center justify-center shadow-md border-2 border-white">
            <Heart className="w-4 h-4 fill-current" />
          </div>
        </div>

        <span className="text-xs font-semibold tracking-[0.25em] uppercase text-champagne-300 mb-2">
          {t.miniTitle}
        </span>

        <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-white mb-4 drop-shadow">
          {EVENT_CONFIG.title}
        </h1>

        <div className="inline-flex flex-wrap items-center justify-center gap-2.5 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs text-warm-100 mb-6">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-champagne-300" />
            <span>{t.date}</span>
          </span>
          <span className="text-white/40">•</span>
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-rose-300" />
            <span>{t.venue}</span>
          </span>
        </div>

        <div className="w-full bg-black/60 backdrop-blur-md p-6 rounded-3xl border border-champagne-300/30 shadow-2xl flex flex-col items-center gap-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-champagne-500/20 border border-champagne-400/40 text-champagne-200 text-[11px] font-semibold uppercase tracking-wider">
            <Clock className="w-3.5 h-3.5 text-champagne-300" />
            <span>
              {language === 'ms'
                ? 'Galeri Acara Telah Tamat'
                : 'Event Gallery Closed'}
            </span>
          </div>

          <h2 className="font-serif text-2xl font-bold text-white mt-1">
            {language === 'ms'
              ? 'Terima Kasih Atas Doa & Ingatan Manis Anda'
              : 'Thank You for Celebrating With Us'}
          </h2>

          <p className="text-xs sm:text-sm text-warm-200/90 leading-relaxed">
            {language === 'ms'
              ? `Buku tamu digital dan tayangan Live Wall ini telah menamatkan tempoh aksesnya${
                  closedDateStr ? ` pada ${closedDateStr}` : ''
                }. Semua foto dan ucapan kenangan telah disimpan dengan selamat untuk pasangan pengantin.`
              : `This digital guestbook and Live Wall has completed its viewing period${
                  closedDateStr ? ` on ${closedDateStr}` : ''
                }. All captured photos and heartfelt wishes have been safely archived for the couple.`}
          </p>
        </div>
      </main>

      {/* Subtle Host Footer */}
      <footer className="relative z-10 w-full text-center py-4 px-4 text-[11px] text-white/45 flex flex-col items-center gap-1.5">
        <p>{t.footerCelebration.replace('{title}', EVENT_CONFIG.title)}</p>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1 text-[10px] text-white/40 hover:text-champagne-300 transition-colors"
        >
          <Lock className="w-2.5 h-2.5" />
          <span>{language === 'ms' ? 'Akses Tuan Rumah' : 'Host Archive Access'}</span>
        </Link>
      </footer>
    </div>
  );
}
