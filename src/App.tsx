import React, { useEffect, useState } from 'react';
import { useHash, go } from './lib/store';
import { Sun, Moon, Menu, X, BookOpen, Presentation, Network, FileText, Gamepad2, Terminal, TrendingUp, CirclePlay, Info, ArrowLeft } from './components/Icon';
import Home from './views/Home';
import TopicPage from './views/TopicPage';
import Slides from './views/Slides';
import MindMap from './views/MindMap';
import Flashcards from './views/Flashcards';
import Quiz from './views/Quiz';
import Compiler from './views/Compiler';
import Pyq from './views/Pyq';
import About from './views/About';
import Animations from './views/Animations';
import Footer from './components/Footer';

const NAV: [string, string, React.ElementType][] = [['', 'Modules', BookOpen], ['slides', 'Slides', Presentation], ['mindmap', 'Mind Map', Network], ['flashcards', 'Flashcards', FileText], ['quiz', 'Quiz', Gamepad2], ['compiler', 'Compiler', Terminal], ['pyq', 'PYQ Analyzer', TrendingUp], ['animations', 'Animations', CirclePlay], ['about', 'About', Info]];
const SAC = 'https://saclearn.ksucet.in/';

function useTheme(): [boolean, () => void] {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const toggle = () => {
    const root = document.documentElement;
    root.classList.add('theme-anim');
    const next = !dark;
    root.classList.toggle('dark', next);
    try { localStorage.setItem('oop-theme', next ? 'dark' : 'light'); } catch { /* ignore */ }
    setDark(next);
    setTimeout(() => root.classList.remove('theme-anim'), 300);
  };
  return [dark, toggle];
}

function Header({ route }: { route: string }) {
  const [dark, toggle] = useTheme();
  const active = (k: string) => k === '' ? (route === '' || route === 'home' || route.startsWith('topic-')) : route === k || route.startsWith(k + '-');
  const links = (cls: string) => NAV.map(([k, l, I]) => <a key={k} href={'#' + k} onClick={e => { e.preventDefault(); go(k); }} className={`navlink ${active(k) ? 'navlink-active' : ''} ${cls}`} aria-current={active(k) ? 'page' : undefined}><I size={16} />{l}</a>);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-[color:var(--bg)] safe-top">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-5 h-16 flex items-center gap-2 sm:gap-3">
        <a href="#" onClick={e => { e.preventDefault(); go(''); }} className="flex items-center gap-2 shrink-0 min-w-0" aria-label="SAC LEARN home">
          <img src="ksucet-light.png" alt="KSU CET" className="h-7 sm:h-8 w-auto dark:hidden" />
          <img src="ksucet-dark.png" alt="KSU CET" className="h-7 sm:h-8 w-auto hidden dark:block" />
          <span className="w-px h-7 bg-line" aria-hidden />
          <span className="rounded-lg px-1.5 py-1 flex items-center" style={{ background: '#08122b' }}><img src="logo-dark.png" alt="" className="h-7 sm:h-8 w-auto" /></span>
          <span className="leading-tight min-w-0 hidden min-[420px]:block">
            <span className="block font-semibold text-fg text-[0.9rem] whitespace-nowrap">SAC LEARN</span>
            <span className="hidden 2xl:block text-[11px] text-muted">An interactive learning platform</span>
          </span>
        </a>
        <nav className="hidden xl:flex items-center gap-0.5 2xl:gap-1 mx-auto" aria-label="Main">{links('')}</nav>
        <div className="flex items-center gap-2 ml-auto xl:ml-0">
          <a href={SAC} className="navlink" style={{ borderColor: "var(--line)" }} aria-label="Back to SAC Learn"><ArrowLeft size={16} /><span className="hidden sm:inline">Back to SAC</span></a>
          <button className="btn btn-icon" onClick={toggle} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>{dark ? <Sun size={17} /> : <Moon size={17} />}</button>
        </div>
      </div>
      <nav className="xl:hidden border-t border-line flex gap-1 overflow-x-auto no-scrollbar px-3 sm:px-5 py-1.5" aria-label="Main">{links('shrink-0')}</nav>
    </header>
  );
}

export default function App() {
  const route = useHash();
  let view: React.ReactNode;
  if (route.startsWith('topic-')) view = <TopicPage route={route.slice(6)} />;
  else if (route.startsWith('slides')) view = <Slides route={route} />;
  else if (route.startsWith('pyq')) view = <Pyq route={route} />;
  else if (route.startsWith('animations')) view = <Animations route={route} />;
  else switch (route) {
    case 'mindmap': view = <MindMap />; break;
    case 'flashcards': view = <Flashcards />; break;
    case 'quiz': view = <Quiz />; break;
    case 'compiler': view = <Compiler />; break;
    case 'about': view = <About />; break;
    default: view = <Home />;
  }
  useEffect(() => {
    const t: Record<string, string> = { slides: 'Slides', mindmap: 'Mind Map', flashcards: 'Flashcards', quiz: 'Quiz', compiler: 'Java Compiler', pyq: 'PYQ Analyzer', animations: 'Animations', about: 'About' };
    document.title = (t[route.split('-')[0]] ? t[route.split('-')[0]] + ' · ' : '') + 'OOP (Java) · SAC LEARN';
  }, [route]);
  return (
    <div className="min-h-dvh flex flex-col">
      <Header route={route} />
      <main className="flex-1 safe-x" key={route.startsWith('topic-') ? 'topic' : route.startsWith('pyq') ? 'pyq' : route.startsWith('animations') ? 'animations' : route}>{view}</main>
      <Footer />
    </div>
  );
}
