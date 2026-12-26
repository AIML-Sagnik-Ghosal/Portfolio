import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Experience from './components/Experience';
import Projects from './components/Projects';
import SkillsAndEducation from './components/SkillsAndEducation';
import AchievementsAndContact from './components/AchievementsAndContact';
import Footer from './components/Footer';
import RagChatbot from './components/RagChatbot';

export default function App() {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('sg-theme');
      return saved === 'light' || saved === 'dark' ? saved : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('sg-theme', theme);
    } catch {
      // Ignore storage failures in private contexts.
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <div className="page-shell">
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <Hero />
        <Experience />
        <Projects />
        <SkillsAndEducation />
        <AchievementsAndContact />
      </main>
      <Footer />
      <RagChatbot />
    </div>
  );
}
