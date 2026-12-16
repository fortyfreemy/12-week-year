import React, { useState } from 'react';
import { PILLAR_CATALOG, SPOTLIGHT_SLOT_COLORS } from '../types/bloom';

interface LifeCircleScreenProps {
  selectedIds: string[];
  onChangeSelectedIds: (nextIds: string[]) => void;
  onContinue: () => void;
}

function polarToCartesian(cx: number, cy: number, r: number, angleInDegrees: number) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(angleInRadians),
    y: cy + r * Math.sin(angleInRadians),
  };
}

function createDonutSegment(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startAngle: number,
  endAngle: number
) {
  const startOuter = polarToCartesian(cx, cy, outerR, endAngle);
  const endOuter = polarToCartesian(cx, cy, outerR, startAngle);
  const startInner = polarToCartesian(cx, cy, innerR, endAngle);
  const endInner = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

  return [
    'M',
    startOuter.x,
    startOuter.y,
    'A',
    outerR,
    outerR,
    0,
    largeArcFlag,
    0,
    endOuter.x,
    endOuter.y,
    'L',
    endInner.x,
    endInner.y,
    'A',
    innerR,
    innerR,
    0,
    largeArcFlag,
    1,
    startInner.x,
    startInner.y,
    'Z',
  ].join(' ');
}

export const LifeCircleScreen: React.FC<LifeCircleScreenProps> = ({
  selectedIds,
  onChangeSelectedIds,
  onContinue,
}) => {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hoveredPillarName, setHoveredPillarName] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const togglePillar = (id: string) => {
    const isSelected = selectedIds.includes(id);
    if (isSelected) {
      onChangeSelectedIds(selectedIds.filter((item) => item !== id));
      return;
    }
    if (selectedIds.length >= 3) {
      showToast('You can spotlight up to 3 pillars. Deselect one to switch.');
      return;
    }
    onChangeSelectedIds([...selectedIds, id]);
  };

  const handleContinueClick = () => {
    if (selectedIds.length < 3) {
      showToast('Please select 3 Spotlight Pillars to continue.');
      return;
    }
    onContinue();
  };

  const selectedCount = selectedIds.length;
  const cx = 120;
  const cy = 120;
  const innerR = 48;
  const outerR = 110;
  const step = 360 / PILLAR_CATALOG.length;
  const gap = 3;

  return (
    <div className="w-full max-w-[430px] md:max-w-4xl mx-auto min-h-[calc(100dvh-3.5rem)] flex flex-col relative pb-28">
      <main className="flex-1 px-5 pt-4 flex flex-col gap-6">
        {/* Editorial Header & Live Selection Status */}
        <section className="flex flex-col items-center text-center gap-2">
          <span className="text-[11px] font-medium tracking-[0.08em] uppercase text-on-surface-variant">
            Week 1 Check-In
          </span>
          <h2 className="font-serif text-[30px] md:text-[34px] leading-[38px] font-medium tracking-[-0.02em] text-on-surface">
            Where does your energy want to go?
          </h2>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-low border border-outline-variant text-on-surface-variant text-[12px] font-medium tracking-[0.04em] mt-1">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span>{selectedCount} of 3 Spotlight Pillars Selected</span>
          </div>
        </section>

        {/* Responsive Layout: Stacked on Mobile, Side-by-Side on Desktop */}
        <div className="flex flex-col md:grid md:grid-cols-12 md:items-center gap-6 md:gap-8">
          {/* Interactive Radial 8-Segment Life Circle SVG */}
          <section className="md:col-span-5 flex flex-col items-center justify-center py-1 gap-2">
            <div className="relative w-[240px] h-[240px] md:w-[264px] md:h-[264px] flex items-center justify-center">
              <svg
                aria-label="8-Pillar Life Circle"
                className="w-full h-full overflow-visible"
                viewBox="0 0 240 240"
              >
                {PILLAR_CATALOG.map((pillar, index) => {
                  const startAngle = index * step + gap / 2;
                  const endAngle = (index + 1) * step - gap / 2;
                  const d = createDonutSegment(cx, cy, innerR, outerR, startAngle, endAngle);
                  const selectionIdx = selectedIds.indexOf(pillar.id);
                  const isSelected = selectionIdx !== -1;
                  const fillHex = isSelected
                    ? SPOTLIGHT_SLOT_COLORS[selectionIdx]?.hex || '#C87D65'
                    : '#F3EFE8';

                  return (
                    <path
                      key={pillar.id}
                      d={d}
                      fill={fillHex}
                      stroke="#FAF7F2"
                      strokeWidth="1.5"
                      className="segment-path"
                      role="button"
                      tabIndex={0}
                      aria-label={`${pillar.name} (${isSelected ? 'Spotlight' : 'Maintenance'})`}
                      aria-pressed={isSelected}
                      onClick={() => togglePillar(pillar.id)}
                      onMouseEnter={() => setHoveredPillarName(pillar.name)}
                      onMouseLeave={() => setHoveredPillarName(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          togglePillar(pillar.id);
                        }
                      }}
                    />
                  );
                })}
              </svg>

              {/* Center Editorial Emblem */}
              <div className="absolute inset-0 m-auto w-[84px] h-[84px] rounded-full bg-surface-container-lowest border border-outline-variant flex flex-col items-center justify-center text-center pointer-events-none ambient-shadow px-2">
                <span className="font-serif text-[20px] font-medium text-primary leading-none tabular-nums">
                  {selectedCount}
                </span>
                <span className="text-[11px] font-medium tracking-[0.04em] text-on-surface-variant mt-1 leading-tight">
                  Spotlight
                </span>
              </div>
            </div>
            <p className="text-xs text-on-surface-variant h-4 text-center">
              {hoveredPillarName ? hoveredPillarName : 'Tap any segment or card to toggle'}
            </p>
          </section>

          {/* 2-Column Grid of 8 Tappable Pillar Cards */}
          <section aria-label="Life Pillars" className="md:col-span-7">
            <div className="grid grid-cols-2 gap-3.5">
              {PILLAR_CATALOG.map((pillar) => {
                const selectionIdx = selectedIds.indexOf(pillar.id);
                const isSelected = selectionIdx !== -1;
                const slotStyle = isSelected ? SPOTLIGHT_SLOT_COLORS[selectionIdx] : null;

                return (
                  <button
                    key={pillar.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => togglePillar(pillar.id)}
                    className={`min-h-[88px] text-left bg-surface-container-lowest rounded-xl p-4 flex flex-col justify-between gap-3 transition-all duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-primary ${
                      isSelected && slotStyle
                        ? `border-2 ${slotStyle.borderClass} ambient-shadow`
                        : 'border border-outline-variant hover:bg-surface-container-low'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full gap-2">
                      <span
                        className={`material-symbols-outlined text-[20px] ${
                          isSelected ? 'text-on-surface' : 'text-on-surface-variant'
                        }`}
                      >
                        {pillar.icon}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-[0.04em] whitespace-nowrap shrink-0 ${
                          isSelected && slotStyle
                            ? `${slotStyle.badgeBg} ${slotStyle.badgeText}`
                            : 'bg-surface-container-low text-on-surface-variant'
                        }`}
                      >
                        {isSelected ? 'Spotlight' : 'Maintenance'}
                      </span>
                    </div>
                    <span className="text-[15px] leading-[20px] font-semibold text-on-surface">
                      {pillar.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      {/* Bottom Sticky Primary CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-40 flex justify-center pointer-events-none">
        <div className="w-full max-w-[430px] md:max-w-4xl px-5 pb-6 pt-5 bg-gradient-to-t from-surface via-surface to-transparent pointer-events-auto flex justify-center">
          <button
            type="button"
            onClick={handleContinueClick}
            className={`w-full md:max-w-md min-h-[50px] py-3.5 px-6 rounded-full bg-primary text-on-primary text-[14px] font-semibold tracking-[0.02em] ambient-shadow hover:bg-primary-container active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-2 ${
              selectedCount === 3 ? 'opacity-100' : 'opacity-65'
            }`}
          >
            <span>
              {selectedCount === 3
                ? 'Spotlight These 3 Pillars'
                : `Select ${3 - selectedCount} More Pillar${3 - selectedCount === 1 ? '' : 's'}`}
            </span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>
      </div>

      {/* Subtle Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-inverse-surface text-inverse-on-surface text-xs font-medium ambient-shadow whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};
