import { useEffect, useRef, useState } from 'react';

// a shorter press is a normal click
const HOLD_DELAY = 400;

// The button is disabled while the reels stop and would miss the release,
// so it is caught on the window. Losing focus also counts as a release.
const releaseEvents = ['pointerup', 'pointercancel', 'blur', 'contextmenu'];

const useHold = () => {
  const [isHolding, setIsHolding] = useState(false);
  const timeoutRef = useRef(null);

  const startHold = () => {
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setIsHolding(true), HOLD_DELAY);
  };

  useEffect(() => {
    const release = () => {
      clearTimeout(timeoutRef.current);
      setIsHolding(false);
    };

    releaseEvents.forEach(name => window.addEventListener(name, release));
    return () => {
      clearTimeout(timeoutRef.current);
      releaseEvents.forEach(name => window.removeEventListener(name, release));
    };
  }, []);

  return { isHolding, startHold };
};

export default useHold;
