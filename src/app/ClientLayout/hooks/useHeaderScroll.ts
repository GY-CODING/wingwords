import { useState, useEffect, useRef } from 'react';

/**
 * Hook para detectar el scroll y aplicar estilos al header.
 *
 * Optimizado con requestAnimationFrame para evitar disparar setState
 * en cada pixel de scroll. Solo actualiza cuando cruza el umbral.
 *
 * @returns scrolled - true si el usuario ha scrolleado más de 20px
 */
export const useHeaderScroll = () => {
  const [scrolled, setScrolled] = useState(false);
  const ticking = useRef(false);

  useEffect(() => {
    const update = () => {
      // React skips the render when the value has not crossed the threshold.
      setScrolled(globalThis.scrollY > 20);
      ticking.current = false;
    };
    const handleScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(update);
    };

    globalThis.addEventListener('scroll', handleScroll, { passive: true });
    return () => globalThis.removeEventListener('scroll', handleScroll);
  }, []);

  return { scrolled };
};
