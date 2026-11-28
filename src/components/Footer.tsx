import React from 'react';
import { Instagram, Youtube, Mail } from './Icon';
import { WhatsAppLine } from './Brand';
import { CONTACT } from '../lib/contacts';

// Same footer as the ATP site.
export default function Footer() {
  const items = [
    { label: 'Instagram', url: CONTACT.instagramKsuCet, icon: <Instagram size={20} strokeWidth={1.8} /> },
    { label: 'YouTube', url: CONTACT.youtube, icon: <Youtube size={20} strokeWidth={1.8} /> },
    { label: 'Email', url: CONTACT.email ? 'mailto:' + CONTACT.email : '', icon: <Mail size={20} strokeWidth={1.8} /> },
    { label: 'WhatsApp', url: CONTACT.whatsapp, icon: <WhatsAppLine /> },
  ];
  return (
    <footer className="border-t border-line mt-16" style={{ background: 'var(--surface)' }}>
      <div className="mx-auto max-w-[1440px] px-4 lg:px-6 py-6 safe-bottom flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <div className="text-sm text-muted md:flex-1">
          <div><span className="font-semibold text-fg"><span className="text-accent">©</span> 2026 SAC LEARN</span><span className="mx-2 text-subtle">·</span>KSU CET Student Assist Cell</div>
          <div className="mt-1">In collab with <a href={CONTACT.instagramKsuCse} target="_blank" rel="noopener noreferrer" className="font-medium text-accent hover:underline underline-offset-4">KSU CSE</a></div>
        </div>
        <div className="flex items-center gap-2">
          {items.map(t => t.url
            ? <a key={t.label} href={t.url} target="_blank" rel="noopener noreferrer" aria-label={t.label} title={t.label} className="w-10 h-10 grid place-items-center rounded-full text-accent hover:bg-accent-soft transition-colors">{t.icon}</a>
            : <span key={t.label} aria-label={t.label + ' (link coming soon)'} title={t.label + ' (link coming soon)'} className="w-10 h-10 grid place-items-center rounded-full text-subtle opacity-60">{t.icon}</span>)}
        </div>
        <div className="text-sm text-muted md:flex-1 md:text-right">Developed by <span className="font-semibold text-accent">Rajath A</span></div>
      </div>
    </footer>
  );
}
