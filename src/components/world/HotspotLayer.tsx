import React, { useEffect, useRef } from 'react';
import { Hotspot } from '../arcade';
import type { Accent } from '../arcade';
import { chapterRange, type RideHotspot, type WorldRide } from '../../data/worldRides';
import { hotspotPositions, useRidePercent } from './rideStore';

/** Inside an info box: 2–3 lines, optional image and link. */
function InfoBoxBody({ hotspot }: { hotspot: RideHotspot }) {
  const { lines, image, link } = hotspot.content;
  return (
    <div className="arcade-infobox">
      {image && <img src={image.src} alt={image.alt} className="mb-3 w-full" loading="lazy" />}
      {lines.map((l, i) => <p key={i}>{l}</p>)}
      {link && (
        <p className="mt-3">
          {link.href.startsWith('#')
            ? <a href={link.href}>{link.label}</a> /* another world on this site: same tab */
            : <a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>}
        </p>
      )}
    </div>
  );
}

/**
 * Where the ride's side panel is right now (desktop: it sits beside the scene), or null when
 * there is none, it is hidden, or it spans the screen (phones: the panel is below the scene).
 * Measured once per frame and shared by all the "?" blocks.
 */
let panelFrame = -1;
let panelRect: DOMRect | null = null;
function sidePanelRect(frameTime: number): DOMRect | null {
  if (frameTime !== panelFrame) {
    panelFrame = frameTime;
    const el = document.querySelector<HTMLElement>('.arcade-ride-screen');
    const shown = !!el && Number(el.style.opacity || '1') > 0.05;
    const rect = shown ? el.getBoundingClientRect() : null;
    panelRect = rect && rect.width < window.innerWidth * 0.6 ? rect : null;
  }
  return panelRect;
}
/** Half of a "?" block (48px) plus its ring and a small gap */
const PIN_CLEARANCE = 44;

/** One hotspot that follows its 3D anchor (or sits at a fixed screen spot). */
function PlacedHotspot({ hotspot, accent }: { hotspot: RideHotspot; accent: Accent }) {
  const ref = useRef<HTMLDivElement>(null);
  const [placement, setPlacement] = React.useState<'right' | 'left'>('right');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (hotspot.screen) {
      el.style.left = `${hotspot.screen.x * 100}%`;
      el.style.top = `${hotspot.screen.y * 100}%`;
      setPlacement(hotspot.screen.x > 0.55 ? 'left' : 'right');
      return;
    }
    // Follow the 3D anchor every frame. left/top (not transform) so the phone pop-up,
    // which is position: fixed, stays centred on the screen.
    let raf = 0;
    let lastSide: 'right' | 'left' = 'right';
    const tick = (frameTime: number) => {
      const pos = hotspotPositions.get(hotspot.id);
      if (pos) {
        // On narrower laptops the anchor can land under the side panel: slide the block
        // left until it sits just clear of it, so it never covers the panel's text.
        let x = pos.x;
        const panel = sidePanelRect(frameTime);
        if (panel && pos.y > panel.top - PIN_CLEARANCE && pos.y < panel.bottom + PIN_CLEARANCE) {
          x = Math.min(x, panel.left - PIN_CLEARANCE);
        }
        el.style.left = `${Math.round(x)}px`;
        el.style.top = `${Math.round(pos.y)}px`;
        el.style.visibility = pos.onScreen ? 'visible' : 'hidden';
        const side = x > window.innerWidth * 0.55 ? 'left' : 'right';
        if (side !== lastSide) { lastSide = side; setPlacement(side); }
      }
      raf = requestAnimationFrame(tick);
    };
    el.style.visibility = 'hidden'; // until the first position arrives
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hotspot]);

  return (
    <div ref={ref} className="arcade-hotspot-pin">
      <Hotspot label={hotspot.label} title={hotspot.content.title} accent={accent} placement={placement}>
        <InfoBoxBody hotspot={hotspot} />
      </Hotspot>
    </div>
  );
}

/**
 * All "?" blocks of the open world. Each shows only during its part of the scroll
 * (default: its chapter's part). Sits above the 3D scene, below the HUD bars.
 */
export function HotspotLayer({ ride, accent }: { ride: WorldRide; accent: Accent }) {
  const percent = useRidePercent();
  const p = percent / 100;

  const visible = ride.chapters.flatMap((ch, i) =>
    ch.hotspots.filter((h) => {
      const [from, to] = h.show ?? chapterRange(ride, i);
      // end is exclusive (except at 100%), so two chapters' blocks never show together at the border
      return p >= from && (p < to || to >= 1);
    }),
  );

  return (
    <div className="arcade-hotspot-layer">
      {visible.map((h) => <PlacedHotspot key={h.id} hotspot={h} accent={accent} />)}
    </div>
  );
}
