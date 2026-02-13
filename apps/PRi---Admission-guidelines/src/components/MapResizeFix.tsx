/**
 * Corrige el bug de Leaflet donde solo se renderiza una franja de tiles.
 * Llama a invalidateSize() cuando el contenedor obtiene su tamaño real.
 */
import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';

export function MapResizeFix() {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();

    const runFix = () => {
      map.invalidateSize();
    };

    // Fix inicial: varios intentos para layouts asíncronos (tabs, scroll, etc.)
    const t1 = requestAnimationFrame(() => runFix());
    const t2 = setTimeout(runFix, 100);
    const t3 = setTimeout(runFix, 300);

    const ro = new ResizeObserver(() => runFix());
    ro.observe(container);

    const onResize = () => runFix();
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      ro.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [map]);

  return null;
}
