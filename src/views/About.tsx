import React from 'react';
import { Instagram, Youtube, Mail, Globe, Users, User, CheckCheck } from '../components/Icon';
import { WhatsAppMark } from '../components/Brand';
import { CONTACT, TEAM, waLink } from '../lib/contacts';

const LINKS = [
  { label: 'KSU CET Unit', sub: 'instagram.com/ksu.cet', url: CONTACT.instagramKsuCet, I: Instagram },
  { label: 'SAC CET', sub: 'instagram.com/studentassistcell_cet', url: CONTACT.instagramSacCet, I: Instagram },
  { label: 'SAC website', sub: 'sac.ksucet.in', url: CONTACT.sacWebsite, I: Globe },
  { label: 'YouTube', sub: 'Link coming soon', url: CONTACT.youtube, I: Youtube },
  { label: 'WhatsApp', sub: 'Chat with us', url: CONTACT.whatsapp, I: WhatsAppMark },
  { label: 'Email', sub: 'Link coming soon', url: CONTACT.email ? 'mailto:' + CONTACT.email : '', I: Mail },
];

function Person({ name, phone }: { name: string; phone: string }) {
  return (
    <div className="card p-4">
      <div className="font-semibold text-fg">{name}</div>
      <a href={waLink(phone, name)} target="_blank" rel="noopener noreferrer" className="wa" aria-label={`Message ${name} on WhatsApp`}>
        <span className="wa-ico"><WhatsAppMark size={20} /></span>
        <span><span className="wa-num">{phone}</span><span className="wa-sub">Message on WhatsApp</span></span>
        <CheckCheck size={18} className="wa-ticks" aria-hidden />
      </a>
    </div>
  );
}

export default function About() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="label">About us</div>
      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-fg">About SAC LEARN</h1>
      <section className="card-soft p-6 mt-6">
        <h2 className="text-lg font-semibold text-accent">Our mission</h2>
        <p className="mt-3 text-muted leading-relaxed">KSU CET SAC Learn was created by students, for students. We make it effortless to find study materials, past question papers, and the academic support you need to succeed through interactive and fun methods.</p>
        <h3 className="font-semibold text-fg mt-5 mb-2">What we do on this website</h3>
        <ul className="space-y-2 text-sm text-muted">
          {[['Interactive notes', 'Syllabus-based study notes for every OOP topic, with key takeaways up front.'], ['Step-by-step animations', 'Watch objects appear on the heap, constructors chain, methods dispatch and exceptions unwind — one step at a time.'], ['Flashcards and quizzes', 'Practise recall and predict-the-output questions, with a streak to keep it fun.'], ['Past question papers', 'Question-bank questions analysed by module and topic.'], ['Java compiler', 'Write and run Java in the browser, with nothing to install.']].map(([b, t]) => (
            <li key={b} className="flex gap-3"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-accent shrink-0" /><span><b className="text-fg font-medium">{b}:</b> {t}</span></li>
          ))}
        </ul>
      </section>
      <section className="card-soft p-6 mt-5">
        <h2 className="text-lg font-semibold text-accent mb-4">Connect with us</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {LINKS.map(({ label, sub, url, I }) => {
            const body = (<><span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${label === 'WhatsApp' ? 'wa-tile' : url ? 'bg-accent-soft text-accent' : 'bg-surface-2 text-subtle'}`}><I size={17} /></span><span className="min-w-0"><span className="block text-sm font-medium text-fg">{label}</span><span className="block text-xs text-muted truncate">{sub}</span></span></>);
            return url
              ? <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="card px-3 py-2.5 flex items-center gap-3 hover:border-accent transition-colors">{body}</a>
              : <div key={label} className="card px-3 py-2.5 flex items-center gap-3 opacity-70" aria-disabled>{body}</div>;
          })}
        </div>
      </section>
      <section className="card-soft p-6 mt-5">
        <h2 className="text-lg font-semibold text-accent mb-4 flex items-center gap-2"><Users size={18} />Contact our team</h2>
        <div className="label mb-2 flex items-center gap-1.5"><User size={12} />Website manager</div>
        <div className="grid sm:grid-cols-2 gap-3"><Person {...TEAM.manager} /></div>
        <div className="label mt-5 mb-2">Web team</div>
        <div className="grid sm:grid-cols-2 gap-3">{TEAM.web.map(p => <Person key={p.name} {...p} />)}</div>
      </section>
    </div>
  );
}
