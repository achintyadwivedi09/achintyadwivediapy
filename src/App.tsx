import React, { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { IntroSequence } from './components/intro/IntroSequence';
import { MicToggle } from './components/MicToggle';
import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { MovingStrips } from './components/MovingStrips';
import { About } from './components/About';
import { Skills } from './components/Skills';
import { Projects } from './components/Projects';
import { Certifications } from './components/Certifications';
import { Experience } from './components/Experience';
import { ContactFooter } from './components/ContactFooter';

export const App: React.FC = () => {
  const mainContentRef = useRef<HTMLDivElement | null>(null);
  const [decodeTrigger, setDecodeTrigger] = useState(false);
  const [soundState, setSoundState] = useState(() => soundEngine.getState());
  const [replayCount, setReplayCount] = useState(0);

  useEffect(() => {
    const unsub = soundEngine.subscribe(setSoundState);
    return unsub;
  }, []);

  // Any click, tap, or key press anywhere turns sound ON if browser blocked autoplay
  useEffect(() => {
    const unlock = () => {
      if (soundEngine.isBlocked() && !soundEngine.isMuted()) {
        void soundEngine.unlockFromGesture();
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const handleHeroDecode = useCallback(() => {
    setDecodeTrigger(true);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setDecodeTrigger(false);
    setReplayCount((c) => c + 1);
  }, []);

  const handleMicClick = useCallback(() => {
    const current = soundEngine.getState();
    // If browser blocked autoplay, clicking the mic unlocks sound & replays intro with sound.
    if (current.blocked) {
      soundEngine.setMuted(false);
      void soundEngine.unlockFromGesture().then(() => {
        setDecodeTrigger(false);
        setReplayCount((c) => c + 1);
      });
      return;
    }
    soundEngine.setMuted(!current.muted);
  }, []);

  const micSlashed = soundState.muted || soundState.blocked;

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#0C0A09] text-[#F3EBDD]">
      <div ref={mainContentRef} className="min-h-screen w-full origin-center bg-[#0C0A09]">
        <Nav onReplayIntro={handleReplayIntro} />

        <main>
          <Hero decodeTrigger={decodeTrigger} />
          <MovingStrips />
          <About />
          <Skills />
          <Projects />
          <Certifications />
          <Experience />
        </main>

        <ContactFooter />
      </div>

      <IntroSequence
        key={replayCount}
        mainContentRef={mainContentRef}
        forceOpen={replayCount > 0}
        onHeroDecodeStart={handleHeroDecode}
      />

      <MicToggle
        slashed={micSlashed}
        blocked={soundState.blocked}
        onClick={handleMicClick}
      />
    </div>
  );
};

export default App;
