import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { trackVisit } from '../services/api';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Skills from '../components/Skills';
import Projects from '../components/Projects';
import Certifications from '../components/Certifications';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import Toast from '../components/Toast';

export default function PublicSite() {
  const [contactOpen, setContactOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const timer = useRef();

  useEffect(() => {
    trackVisit(window.location.pathname || '/', 'home');
  }, []);

  const notify = useCallback((t) => {
    clearTimeout(timer.current);
    setToast({ ...t, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), 5000);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-ink">
        <Navbar onOpenContact={() => setContactOpen(true)} />
        <main id="main" className="page-frame">
          <Hero onOpenContact={() => setContactOpen(true)} />
          <Skills />
          <Projects />
          <Certifications />
          <Contact notify={notify} modalOpen={contactOpen} setModalOpen={setContactOpen} />
          <Footer notify={notify} onOpenContact={() => setContactOpen(true)} />
        </main>
        <Toast toast={toast} onClose={() => setToast(null)} />
      </div>
    </MotionConfig>
  );
}
