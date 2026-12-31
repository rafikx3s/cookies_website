import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  ArrowRight,
  X,
  Plus,
  Minus,
  Check,
  Sparkles,
} from 'lucide-react';
import brandLogo from '../pics/crave-wordmark.png';
import { api, cachedCatalog, cacheCatalog, formatPrice, type CatalogResponse } from './catalog';


export const BRAND_CONFIG = {
  name: 'Crave',
  tagline: 'Made to be craved',
  currency: 'DA',
  navLinks: [
    { id: 'featured', label: 'Home', active: true },
    { id: 'catalog', label: 'Menu', active: false },
    { id: 'customize', label: 'Customize', active: false },
  ],
  socials: [
    {
      name: 'Instagram',
      url: 'https://www.instagram.com/crave.sis/#',
      icon: 'instagram',
    },
    {
      name: 'TikTok',
      url: 'https://www.tiktok.com/@funchycookies?lang=en',
      icon: 'tiktok',
    },
    {
      name: 'Facebook',
      url: 'https://www.facebook.com/profile.php?id=61597241880512',
      icon: 'facebook',
    },
  ],
};

function HandwrittenSlogan({ text }: { text: string }) {
  const clipFrames = [
    'inset(-25% 100% -25% 0%)',
    'inset(-25% 70% -25% 0%)',
    'inset(-25% 68% -25% 0%)',
    'inset(-25% 51% -25% 0%)',
    'inset(-25% 49% -25% 0%)',
    'inset(-25% 35% -25% 0%)',
    'inset(-25% 33% -25% 0%)',
    'inset(-25% -6% -25% 0%)',
  ];
  const penPositions = ['0%', '30%', '32%', '49%', '51%', '65%', '67%', '100%'];
  const times = [0, 0.24, 0.29, 0.44, 0.49, 0.64, 0.69, 1];

  return (
    <p className="display-heading hero-slogan" lang="en" aria-label={text}>
      <span className="hero-slogan-track">
        <span className="hero-slogan-ghost" aria-hidden="true">
          {text}
        </span>
        <motion.span
          className="hero-slogan-ink"
          aria-hidden="true"
          initial={{ clipPath: clipFrames[0] }}
          animate={{ clipPath: clipFrames }}
          transition={{ duration: 2.6, delay: 0.2, times, ease: 'easeInOut' }}
        >
          {text}
        </motion.span>
        <motion.span
          className="hero-slogan-pen"
          aria-hidden="true"
          initial={{ left: '0%', opacity: 0, scale: 0.5 }}
          animate={{
            left: penPositions,
            opacity: [0, 0.9, 0.35, 0.9, 0.35, 0.9, 0.35, 0],
            scale: [0.5, 1, 0.75, 1, 0.75, 1, 0.75, 0.4],
          }}
          transition={{ duration: 2.6, delay: 0.2, times, ease: 'easeInOut' }}
        />
      </span>
    </p>
  );
}

function CookieVisual({
  imageSrc,
  alt,
  visualConfig = {},
  className = '',
  isThumbnail = false,
}) {
  if (imageSrc) {
    return (
      <img
        src={imageSrc}
        alt={alt}
        className={`object-contain select-none pointer-events-none ${className}`}
        draggable={false}
      />
    );
  }

  const {
    doughFill = '#C98A4B',
    doughHighlight = '#E6AF72',
    doughShadow = '#7A471E',
    chunkFill = '#2C150C',
    chunkHighlight = '#5A311E',
    drizzleFill = null,
  } = visualConfig;

  const uid = useMemo(() => Math.random().toString(36).slice(2, 8), []);

  return (
    <svg
      viewBox="0 0 420 420"
      className={`select-none pointer-events-none overflow-visible ${className}`}
      aria-label={alt}
    >
      <defs>
        <radialGradient id={`cookieBase-${uid}`} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor={doughHighlight} />
          <stop offset="58%" stopColor={doughFill} />
          <stop offset="100%" stopColor={doughShadow} />
        </radialGradient>
        <radialGradient id={`cookieRim-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="76%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.34)" />
        </radialGradient>
        <filter id={`chunkShadow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="rgba(0,0,0,0.45)" />
        </filter>
      </defs>

      <path
        d="M210,34 C252,32 292,48 324,75 C355,101 381,139 385,182 C389,224 378,269 352,304 C326,339 286,367 242,377 C198,387 151,382 113,358 C75,334 45,295 36,251 C27,207 36,158 61,120 C86,82 126,54 169,41 C183,37 196,35 210,34 Z"
        fill={`url(#cookieBase-${uid})`}
      />

      <path
        d="M210,34 C252,32 292,48 324,75 C355,101 381,139 385,182 C389,224 378,269 352,304 C326,339 286,367 242,377 C198,387 151,382 113,358 C75,334 45,295 36,251 C27,207 36,158 61,120 C86,82 126,54 169,41 C183,37 196,35 210,34 Z"
        fill={`url(#cookieRim-${uid})`}
      />

      {!isThumbnail && (
        <g stroke={doughShadow} strokeWidth="2.5" strokeLinecap="round" opacity="0.32" fill="none">
          <path d="M98,142 Q125,155 142,135" />
          <path d="M265,112 Q288,128 315,118" />
          <path d="M132,292 Q165,278 190,302" />
          <path d="M258,278 Q285,262 312,284" />
        </g>
      )}

      <g filter={`url(#chunkShadow-${uid})`}>
        <path
          d="M128,112 C142,102 166,108 171,124 C176,140 160,156 141,154 C122,152 114,122 128,112 Z"
          fill={chunkFill}
        />
        <ellipse cx="143" cy="121" rx="11" ry="5" fill={chunkHighlight} opacity="0.45" />

        <path
          d="M236,145 C258,136 289,148 294,171 C299,194 277,214 252,211 C227,208 214,154 236,145 Z"
          fill={chunkFill}
        />
        <ellipse cx="258" cy="159" rx="15" ry="6" fill={chunkHighlight} opacity="0.45" />

        <path
          d="M104,205 C121,196 146,204 149,222 C152,240 132,254 114,250 C96,246 87,214 104,205 Z"
          fill={chunkFill}
        />
        <ellipse cx="120" cy="215" rx="10" ry="4.5" fill={chunkHighlight} opacity="0.4" />

        <path
          d="M188,248 C210,240 236,252 239,274 C242,296 218,312 196,307 C174,302 166,256 188,248 Z"
          fill={chunkFill}
        />
        <ellipse cx="207" cy="261" rx="13" ry="5" fill={chunkHighlight} opacity="0.45" />

        <path
          d="M202,76 C216,70 234,78 236,92 C238,106 221,116 207,113 C193,110 188,82 202,76 Z"
          fill={chunkFill}
        />

        <path
          d="M284,238 C299,232 318,240 320,255 C322,270 305,281 290,277 C275,273 269,244 284,238 Z"
          fill={chunkFill}
        />
      </g>

      {drizzleFill && (
        <g stroke={drizzleFill} strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.88">
          <path d="M95,165 C155,145 255,185 325,155" />
          <path d="M88,225 C165,200 250,245 332,215" />
          <path d="M125,285 C185,265 245,295 298,275" />
        </g>
      )}
    </svg>
  );
}

function SocialIcon({ type }) {
  switch (type) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="1.8">
          <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
          <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
          <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.514c-1.491 0-1.956.93-1.956 1.886v2.268h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073Z" />
        </svg>
      );
    default:
      return null;
  }
}

function CookieCustomizerView({ onAddCustomToCart, onBackToShowcase, customizerConfig }) {
  const validDoughs = useMemo(
    () => customizerConfig.doughs.filter((d) => d && d.id),
    [customizerConfig]
  );
  const validChocs = useMemo(
    () => customizerConfig.chocolates.filter((c) => c && c.id),
    [customizerConfig]
  );
  const validToppings = useMemo(
    () => customizerConfig.toppings.filter((t) => t && t.id),
    [customizerConfig]
  );

  const [selectedDough, setSelectedDough] = useState(validDoughs[0]);
  const [selectedChoc, setSelectedChoc] = useState(validChocs[0]);
  const [selectedToppings, setSelectedToppings] = useState(validToppings.length ? [validToppings[0]] : []);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const toggleTopping = (topping) => {
    setSelectedToppings((prev) => {
      const exists = prev.some((t) => t.id === topping.id);
      if (exists) {
        return prev.filter((t) => t.id !== topping.id);
      }
      return [...prev, topping];
    });
  };

  const unitPrice = useMemo(() => {
    const toppingsSum = selectedToppings.reduce(
      (sum, t) => sum + (Number(t?.price) || 0),
      0
    );
    return Math.round(
      ((Number(selectedDough?.price) || 0) +
        (Number(selectedChoc?.price) || 0) +
        toppingsSum) / 5
    ) * 5;
  }, [selectedDough, selectedChoc, selectedToppings]);

  const liveVisualConfig = useMemo(
    () => ({
      doughFill: selectedDough?.doughFill || '#C98A4B',
      doughHighlight: selectedDough?.doughHighlight || '#E6AF72',
      doughShadow: selectedDough?.doughShadow || '#7A471E',
      chunkFill: selectedChoc?.chunkFill || '#24110A',
      chunkHighlight: selectedChoc?.chunkHighlight || '#4E2A1C',
      drizzleFill:
        selectedToppings.length > 0
          ? selectedToppings[selectedToppings.length - 1].drizzleFill
          : null,
    }),
    [selectedDough, selectedChoc, selectedToppings]
  );

  const handleBuildOrder = () => {
    const toppingNames =
      selectedToppings.length > 0
        ? selectedToppings.map((t) => t.name).join(', ')
        : 'No extra toppings';

    onAddCustomToCart({
      key: `custom-${selectedDough.id}-${selectedChoc.id}-${selectedToppings
        .map((t) => t.id)
        .sort()
        .join('-')}`,
      id: 'custom-cookie',
      custom: { dough: selectedDough.id, chocolate: selectedChoc.id, toppings: selectedToppings.map(t => t.id) },
      name: `Custom ${selectedDough.name}`,
      variant: `${selectedChoc.name} • ${toppingNames}`,
      price: unitPrice,
      quantity,
      visualConfig: liveVisualConfig,
      image: selectedDough.image || '',
    });

    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <motion.div
      key="customizer-view"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="customizer-view relative z-10 max-w-[1440px] mx-auto w-full px-5 sm:px-10 pt-24 sm:pt-28 pb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
    >
      <div className="lg:col-span-5 flex flex-col items-center justify-center text-center">
        <div className="w-full flex items-center justify-between mb-2">
          <button
            onClick={onBackToShowcase}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest px-3.5 py-2 rounded-full border border-[#63351D]/20 bg-[#63351D]/5 hover:bg-[#63351D]/15 transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Showcase
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-[#F4CF70]/20 text-[#60351F] border border-[#F3C677]/30">
            <Sparkles className="w-3.5 h-3.5" />
            Live Cookie Lab
          </span>
        </div>

        <motion.div
          animate={{ y: [-7, 7, -7], rotate: [-1.5, 1.5, -1.5] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          className="relative w-60 h-60 sm:w-72 sm:h-72 my-3 flex items-center justify-center"
        >
          <div
            className="absolute inset-4 rounded-full blur-3xl opacity-55 transition-colors duration-500"
            style={{ backgroundColor: liveVisualConfig.doughHighlight }}
          />
          <CookieVisual
            imageSrc={selectedDough?.image}
            alt="Custom Cookie Preview"
            visualConfig={liveVisualConfig}
            className="w-full h-full drop-shadow-[0_28px_36px_rgba(0,0,0,0.65)]"
          />
        </motion.div>

        <div className="max-w-sm">
          <p className="text-xs uppercase tracking-[0.22em] text-[#60351F] mb-1">
            Your Custom Recipe
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            {selectedDough?.name}
          </h2>
          <p className="text-sm text-[#60351F]/75 mt-1">
            With {selectedChoc?.name}
            {selectedToppings.length > 0
              ? ` + ${selectedToppings.map((t) => t.name).join(', ')}`
              : ''}
          </p>
        </div>
      </div>

      <div className="lg:col-span-7 bg-[#63351D]/5 backdrop-blur-xl border border-[#63351D]/15 rounded-3xl p-5 sm:p-7 shadow-2xl space-y-6">
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#F4CF70] text-[#2B170A] text-xs font-bold flex items-center justify-center">
                1
              </span>
              <h3 className="text-sm sm:text-base font-semibold tracking-wide uppercase">
                Choose Cookie Dough
              </h3>
            </div>
            <span className="text-xs text-[#60351F]/60">Scroll horizontally →</span>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
            {validDoughs.map((dough) => {
              const isSelected = selectedDough?.id === dough.id;
              return (
                <button
                  key={dough.id}
                  onClick={() => setSelectedDough(dough)}
                  className={`snap-start shrink-0 w-40 sm:w-44 p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#F4CF70]/20 border-[#F3C677] shadow-[0_0_24px_rgba(243,198,119,0.25)] scale-[1.02]'
                      : 'bg-[#63351D]/5 border-[#63351D]/10 hover:bg-[#63351D]/10 hover:border-[#63351D]/25'
                  }`}
                >
                  <div className="w-full h-20 rounded-xl bg-[#FFF8DE]/85 mb-2.5 flex items-center justify-center overflow-hidden p-2 relative">
                    <CookieVisual
                      imageSrc={dough.image}
                      alt={dough.name}
                      visualConfig={{
                        doughFill: dough.doughFill,
                        doughHighlight: dough.doughHighlight,
                        doughShadow: dough.doughShadow,
                        chunkFill: dough.doughShadow,
                        chunkHighlight: dough.doughFill,
                      }}
                      isThumbnail
                      className="w-16 h-16"
                    />
                    {isSelected && (
                      <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#F4CF70] text-[#2B170A] flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold leading-snug">{dough.name}</p>
                    <p className="text-[11px] text-[#60351F]/65 line-clamp-1 mt-0.5">{dough.note}</p>
                    <p className="text-xs font-semibold text-[#60351F] mt-1.5">
                      {formatPrice(Number(dough.price) || 0)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#F4CF70] text-[#2B170A] text-xs font-bold flex items-center justify-center">
                2
              </span>
              <h3 className="text-sm sm:text-base font-semibold tracking-wide uppercase">
                Choose Chocolate Melt
              </h3>
            </div>
            <span className="text-xs text-[#60351F]/60">Scroll horizontally →</span>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
            {validChocs.map((choc) => {
              const isSelected = selectedChoc?.id === choc.id;
              return (
                <button
                  key={choc.id}
                  onClick={() => setSelectedChoc(choc)}
                  className={`snap-start shrink-0 w-40 sm:w-44 p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#F4CF70]/20 border-[#F3C677] shadow-[0_0_24px_rgba(243,198,119,0.25)] scale-[1.02]'
                      : 'bg-[#63351D]/5 border-[#63351D]/10 hover:bg-[#63351D]/10 hover:border-[#63351D]/25'
                  }`}
                >
                  <div className="w-full h-16 rounded-xl bg-[#FFF8DE]/85 mb-2.5 flex items-center justify-center overflow-hidden p-2 relative">
                    {choc.image ? (
                      <img
                        src={choc.image}
                        alt={choc.name}
                        className="w-14 h-14 object-contain"
                      />
                    ) : (
                      <div
                        className="w-11 h-11 rounded-2xl rotate-12 shadow-lg border border-[#63351D]/15"
                        style={{
                          background: `linear-gradient(135deg, ${choc.chunkHighlight}, ${choc.chunkFill})`,
                        }}
                      />
                    )}
                    {isSelected && (
                      <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#F4CF70] text-[#2B170A] flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold leading-snug">{choc.name}</p>
                    <p className="text-[11px] text-[#60351F]/65 line-clamp-1 mt-0.5">{choc.note}</p>
                    <p className="text-xs font-semibold text-[#60351F] mt-1.5">
                      +{formatPrice(Number(choc.price) || 0)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#F4CF70] text-[#2B170A] text-xs font-bold flex items-center justify-center">
                3
              </span>
              <h3 className="text-sm sm:text-base font-semibold tracking-wide uppercase">
                Add Extra Toppings
              </h3>
            </div>
            <span className="text-xs text-[#60351F]/60">Pick as many as you want</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {validToppings.map((top) => {
              const active = selectedToppings.some((t) => t.id === top.id);
              return (
                <button
                  key={top.id}
                  onClick={() => toggleTopping(top)}
                  className={`px-3.5 py-2.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                    active
                      ? 'bg-[#F4CF70]/20 border-[#F3C677] text-[#60351F]'
                      : 'bg-[#63351D]/5 border-[#63351D]/10 text-[#60351F]/80 hover:bg-[#63351D]/10'
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium">
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center border transition ${
                        active
                          ? 'bg-[#F4CF70] border-[#F3C677] text-[#2B170A]'
                          : 'border-[#63351D]/30 bg-transparent'
                      }`}
                    >
                      {active ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Plus className="w-3 h-3" />}
                    </span>
                    {top.name}
                  </span>
                  <span className="text-xs font-semibold text-[#60351F]">
                    +{formatPrice(Number(top.price) || 0)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-[#63351D]/15 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-[#63351D]/5 border border-[#63351D]/15 rounded-full px-2 py-1">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-full hover:bg-[#63351D]/10 flex items-center justify-center cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center font-semibold text-sm">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="w-8 h-8 rounded-full hover:bg-[#63351D]/10 flex items-center justify-center cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#60351F]/60">Total</p>
              <p className="text-2xl font-bold text-[#60351F]">
                {formatPrice((unitPrice * quantity))}
              </p>
            </div>
          </div>

          <button
            onClick={handleBuildOrder}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#F4CF70] text-[#2B170A] font-semibold text-sm hover:brightness-105 active:scale-[0.98] transition shadow-[0_12px_30px_rgba(243,198,119,0.35)] cursor-pointer"
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4 stroke-[2.5]" />
                Added Custom Cookie!
              </>
            ) : (
              <>
                Add Custom Cookie
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default function App() {
  const [catalog, setCatalog] = useState(cachedCatalog);
  const [catalogStatus, setCatalogStatus] = useState<'loading' | 'ready' | 'offline'>('loading');
  const PRODUCTS = catalog.cookies;
  useEffect(() => {
    api<CatalogResponse>('/api/catalog')
      .then(result => {
        if (!result.catalog || !['cookies', 'doughs', 'chocolates', 'toppings'].every(key => Array.isArray(result.catalog[key]))) {
          throw new Error('Invalid catalog response');
        }
        setCatalog(result.catalog); cacheCatalog(result.catalog); setCatalogStatus('ready');
      })
      .catch(() => setCatalogStatus('offline'));
  }, []);
  const [activeView, setActiveView] = useState('featured');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(
    PRODUCTS[0]?.defaultVariant || PRODUCTS[0]?.variants?.[0] || ''
  );
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerLocation, setCustomerLocation] = useState('');
  const [customerDetails, setCustomerDetails] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [orderSubmitted, setOrderSubmitted] = useState(false);

  const activeProduct = PRODUCTS[currentIndex] || PRODUCTS[0];

  useEffect(() => {
    setSelectedVariant(
      activeProduct?.defaultVariant || activeProduct?.variants?.[0] || ''
    );
  }, [currentIndex, activeProduct]);

  const handleNext = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => PRODUCTS.length ? (prev + 1) % PRODUCTS.length : 0);
  }, [PRODUCTS.length]);

  const handlePrev = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prev) => PRODUCTS.length ? (prev - 1 + PRODUCTS.length) % PRODUCTS.length : 0);
  }, [PRODUCTS.length]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (activeView !== 'featured' || isCartOpen || isCatalogOpen) return;
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, isCartOpen, isCatalogOpen, handleNext, handlePrev]);

  const handleAddFeaturedToCart = () => {
    const key = `${activeProduct.id}-${selectedVariant}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key,
          id: activeProduct.id,
          name: activeProduct.subtitle || activeProduct.name,
          variant: selectedVariant,
          price: activeProduct.price,
          quantity: 1,
          visualConfig: activeProduct.visualConfig,
          image: activeProduct.image,
        },
      ];
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1200);
  };

  const handleAddCustomToCart = (customItem) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.key === customItem.key);
      if (existing) {
        return prev.map((item) =>
          item.key === customItem.key
            ? { ...item, quantity: item.quantity + customItem.quantity }
            : item
        );
      }
      return [...prev, customItem];
    });
  };

  const updateCartQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const algerianPhoneRegex = /^(?:0|\+213|00213)[567]\d{8}$/;

  const [checkoutError, setCheckoutError] = useState('');
  const [orderReceipt, setOrderReceipt] = useState('');
  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    const cleanedPhone = customerPhone.replace(/[\s\-().]/g, '');
    if (!algerianPhoneRegex.test(cleanedPhone)) {
      setPhoneError('Please enter a valid Algerian phone number.');
      return;
    }
    setPhoneError(''); setCheckoutError(''); setOrderSubmitted(true);
    try {
      const result = await api<{ id: string }>('/api/orders', 'POST', {
        customer: { name: customerName, phone: cleanedPhone, location: customerLocation, details: customerDetails },
        items: cart.map(item => ({ id: item.id, variant: item.variant, quantity: item.quantity, custom: item.custom })),
      });
      setOrderReceipt(result.id); setCart([]); setIsCheckingOut(false);
      setCustomerName(''); setCustomerPhone(''); setCustomerLocation(''); setCustomerDetails('');
    } catch (error: any) {
      setCheckoutError(error.message || 'Unable to place your order. Please try again.');
    } finally { setOrderSubmitted(false); }
  };

  const heroStageVariants = {
    enter: (dir) => ({
      opacity: 0,
      scale: 0.72,
      x: dir > 0 ? 150 : -150,
      y: dir > 0 ? 110 : -90,
      rotate: dir > 0 ? 14 : -14,
    }),
    center: {
      opacity: 1,
      scale: 1,
      x: 0,
      y: 0,
      rotate: 0,
      transition: {
        duration: 0.65,
        ease: [0.22, 1, 0.36, 1],
      },
    },
    exit: (dir) => ({
      opacity: 0,
      scale: 0.76,
      x: dir > 0 ? -150 : 150,
      y: dir > 0 ? -90 : 110,
      rotate: dir > 0 ? -12 : 12,
      transition: {
        duration: 0.45,
        ease: [0.4, 0, 1, 1],
      },
    }),
  };

  if (!activeProduct) {
    return <main className="catalog-message">
      <h1>Crave Cookies</h1>
      <p>{catalogStatus === 'loading' ? 'Loading the menu…' : 'No cookies are on the menu yet.'}</p>
      <a href="/admin">Owner dashboard</a>
    </main>;
  }
  const canCustomize = catalog.doughs.length > 0 && catalog.chocolates.length > 0;
  const isArabicHeading = /\p{Script=Arabic}/u.test(activeProduct.name);
  const activeBg =
    activeView === 'customize' ? '#FFF1C5' : activeProduct.backgroundColor;
  const activeSpot =
    activeView === 'customize' ? '#F6CF6B' : activeProduct.spotlightColor;
  const activeText =
    activeView === 'customize' ? '#592F1B' : activeProduct.textColor;

  return (
    <div
      className="storefront relative min-h-screen w-full overflow-x-hidden flex flex-col justify-between transition-colors duration-700"
      style={{
        backgroundColor: activeBg,
        color: activeText,
        fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      <div
        className="pointer-events-none fixed inset-0 transition-all duration-700"
        style={{
          background: `linear-gradient(rgba(70, 34, 15, .07), rgba(70, 34, 15, .07)), radial-gradient(circle at 52% 48%, ${activeSpot}66 0%, ${activeBg}00 68%)`,
        }}
      />

      <header className="site-header fixed top-0 left-0 right-0 z-30 px-5 sm:px-10 py-4">
        <div className="header-inner max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          <button
            onClick={() => setActiveView('featured')}
            aria-label={BRAND_CONFIG.name}
            className="flex items-center group cursor-pointer"
          >
            <span className="brand-lockup">
              <img src={brandLogo} alt={BRAND_CONFIG.name} className="brand-wordmark" draggable={false} />
              <span className="brand-caption">COOKIE STUDIO</span>
            </span>
          </button>

          <nav className="site-nav" aria-label="Main navigation">
            {BRAND_CONFIG.navLinks.map((link) => {
              const isActive =
                (link.id === 'featured' && activeView === 'featured' && !isCatalogOpen) ||
                (link.id === 'catalog' && isCatalogOpen) ||
                (link.id === 'customize' && activeView === 'customize' && !isCatalogOpen);
              return (
                <button
                  key={link.id}
                  onClick={() => {
                    if (link.id === 'catalog') {
                      setIsCatalogOpen(true);
                    } else if (link.id !== 'customize' || canCustomize) {
                      setActiveView(link.id);
                    }
                  }}
                  disabled={link.id === 'customize' && !canCustomize}
                  aria-current={isActive ? 'page' : undefined}
                  className={`site-nav-link ${isActive ? 'is-active' : ''}`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsCartOpen(true)}
              aria-label="Open shopping bag"
              className="relative w-10 h-10 rounded-full bg-[#63351D]/12 hover:bg-[#63351D]/20 backdrop-blur-md border border-[#63351D]/20 flex items-center justify-center transition cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              {totalCartItems > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#F4CF70] text-[#2B170A] text-[11px] font-bold flex items-center justify-center shadow">
                  {totalCartItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {activeView === 'customize' ? (
          <CookieCustomizerView
            onAddCustomToCart={handleAddCustomToCart}
            onBackToShowcase={() => setActiveView('featured')}
            customizerConfig={catalog}
          />
        ) : (
          <motion.main
            key="featured-showcase"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="showcase relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-10 pt-24 pb-8 grid items-center"
          >
            <div className="showcase-visual flex flex-col items-center justify-center">
              <HandwrittenSlogan text={BRAND_CONFIG.tagline} />
              <div className="cookie-stage relative w-64 h-64 sm:w-80 sm:h-80 xl:w-[410px] xl:h-[410px] flex items-center justify-center">
                <button onClick={handlePrev} aria-label="Previous cookie" className="carousel-arrow carousel-prev"><ChevronLeft size={20} /></button>
                <AnimatePresence custom={direction} mode="wait">
                  <motion.div
                    key={activeProduct.id}
                    custom={direction}
                    variants={heroStageVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    className="w-full h-full flex items-center justify-center"
                  >
                    <motion.div
                      animate={{ y: [-8, 8, -8], rotate: [-1.5, 1.5, -1.5] }}
                      transition={{
                        duration: 5.5,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="w-full h-full flex items-center justify-center"
                    >
                      <CookieVisual
                        imageSrc={activeProduct.image}
                        alt={activeProduct.subtitle || activeProduct.name}
                        visualConfig={activeProduct.visualConfig}
                        className="w-full h-full drop-shadow-[0_34px_42px_rgba(0,0,0,0.65)]"
                      />
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
                <button onClick={handleNext} aria-label="Next cookie" className="carousel-arrow carousel-next"><ChevronRight size={20} /></button>
              </div>

              <p className="text-xs sm:text-sm tracking-wide text-[#60351F]/75 text-center mt-2">
                {activeProduct.subtitle}
              </p>
            </div>
            <div className="showcase-details">
              <div className="showcase-info flex flex-col items-start justify-center space-y-5">
              <div className="flex items-center gap-3">
                <span className="text-xs uppercase tracking-[0.2em] text-[#60351F]/60 ml-1">
                  0{currentIndex + 1} / 0{PRODUCTS.length}
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProduct.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.35 }}
                  className="space-y-4"
                >
                  <span className="inline-block text-xs font-semibold uppercase tracking-[0.22em] text-[#60351F]">
                    {activeProduct.category}
                  </span>
                  <h1
                    lang={isArabicHeading ? 'ar' : undefined}
                    dir={isArabicHeading ? 'rtl' : undefined}
                    className={`display-heading product-title font-bold ${isArabicHeading ? 'arabic-heading' : ''}`}
                  >
                    {activeProduct.name}
                  </h1>
                  <p className="text-sm sm:text-base text-[#60351F]/75 leading-relaxed max-w-md">
                    {activeProduct.description}
                  </p>
                  {activeProduct.details && <div className="product-details">
                    <h2 className="text-xs font-semibold uppercase tracking-[0.18em]">Details</h2>
                    <p className="text-sm sm:text-base text-[#60351F]/75 leading-relaxed max-w-md">{activeProduct.details}</p>
                  </div>}
                </motion.div>
              </AnimatePresence>
              </div>
              <div className="showcase-purchase">
                <AnimatePresence mode="wait">
                  <motion.div key={activeProduct.id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.35 }}>
                    <div>
                    <div className="text-4xl sm:text-5xl font-bold tracking-tight">
                      {formatPrice(activeProduct.price)}
                    </div>
                    {activeProduct.previousPrice && (
                      <div className="text-xl sm:text-2xl text-[#60351F]/45 line-through font-medium mt-0.5">
                        {formatPrice(activeProduct.previousPrice)}
                      </div>
                    )}
                  </div>
                  </motion.div>
                </AnimatePresence>

              </div>
              <AnimatePresence mode="wait">
                <motion.div key={activeProduct.id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.35 }}>
                  {activeProduct.variants && activeProduct.variants.length > 0 && (
                    <div className="space-y-2.5">
                      <p className="text-xs uppercase tracking-[0.18em] text-[#60351F]/70">
                        {activeProduct.variantLabel || 'Select option'}
                      </p>
                      <div className="flex gap-2.5">
                        {activeProduct.variants.map((variant) => {
                          const isSelected = selectedVariant === variant;
                          return (
                            <button
                              key={variant}
                              onClick={() => setSelectedVariant(variant)}
                              className={`min-w-[48px] h-11 px-3 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                                isSelected
                                  ? 'bg-[#60351F] text-[#FFF5D6] border-[#60351F] shadow-lg scale-105'
                                  : 'bg-[#63351D]/5 text-[#60351F]/85 border-[#63351D]/25 hover:bg-[#63351D]/15'
                              }`}
                            >
                              {variant}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
              <div className="showcase-actions">
                <button
                  onClick={() => setActiveView('customize')}
                  disabled={!canCustomize}
                  aria-label="Customize Cookies"
                  className="customize-quick inline-flex items-center rounded-full border border-[#F3C677]/50 bg-[#F4CF70]/15 text-[#60351F] hover:bg-[#F4CF70] hover:text-[#241309] font-semibold text-sm transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span className="customize-label">Customize Cookies</span>
                </button>
                <button
                  onClick={handleAddFeaturedToCart}
                  className="order-cta inline-flex items-center gap-3 rounded-full bg-[#60351F] text-[#FFF5D6] font-semibold hover:scale-[1.02] active:scale-[0.98] transition shadow-xl cursor-pointer"
                >
                  <span>{addedFeedback ? 'Added to Box' : 'Order this box'}</span>
                  <span className="w-8 h-8 rounded-full bg-[#F4CF70] text-[#60351F] flex items-center justify-center">
                    {addedFeedback ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <ArrowRight className="w-4 h-4" />
                    )}
                  </span>
                </button>
              </div>
            </div>
          </motion.main>
        )}
      </AnimatePresence>

      <footer className="site-footer relative z-20 px-5 sm:px-10 py-5">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4 text-[#60351F]/75">
            {BRAND_CONFIG.socials.map((soc) => (
              <a
                key={soc.name}
                href={soc.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={soc.name}
                className="w-8 h-8 rounded-full hover:bg-[#63351D]/15 flex items-center justify-center transition"
              >
                <SocialIcon type={soc.icon} />
              </a>
            ))}
          </div>

          <a href="/admin" className="text-xs font-semibold underline underline-offset-4">Owner dashboard</a>
          {activeView === 'featured' && (
            <div className="flex items-center gap-2">
              {PRODUCTS.map((prod, idx) => (
                <button
                  key={prod.id}
                  onClick={() => {
                    setDirection(idx > currentIndex ? 1 : -1);
                    setCurrentIndex(idx);
                  }}
                  aria-label={`Select ${prod.subtitle}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === currentIndex
                      ? 'w-7 bg-[#F4CF70]'
                      : 'w-2 bg-[#63351D]/35 hover:bg-[#63351D]/60'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </footer>
      {catalogStatus === 'offline' && <p className="relative z-20 px-5 pb-3 text-center text-xs">
        Showing the saved menu. Live updates are unavailable.{' '}
        <button className="underline" onClick={() => window.location.reload()}>Retry</button>
      </p>}

      <AnimatePresence>
        {isCatalogOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-5"
            onClick={() => setIsCatalogOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl bg-[#FFF4D2] border border-[#63351D]/15 rounded-3xl p-6 sm:p-8 text-[#60351F] shadow-2xl max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#60351F]">
                    Freshly Baked Daily
                  </p>
                  <h2 className="text-2xl font-bold">All Signature Cookies</h2>
                </div>
                <button
                  onClick={() => setIsCatalogOpen(false)}
                  className="w-9 h-9 rounded-full bg-[#63351D]/10 hover:bg-[#63351D]/20 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {PRODUCTS.map((prod, idx) => (
                  <button
                    key={prod.id}
                    onClick={() => {
                      setDirection(idx > currentIndex ? 1 : -1);
                      setCurrentIndex(idx);
                      setActiveView('featured');
                      setIsCatalogOpen(false);
                    }}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-[#63351D]/5 hover:bg-[#63351D]/12 border border-[#63351D]/10 text-left transition cursor-pointer"
                  >
                    <CookieVisual
                      imageSrc={prod.image}
                      alt={prod.subtitle}
                      visualConfig={prod.visualConfig}
                      isThumbnail
                      className="w-20 h-20 shrink-0"
                    />
                    <div className="flex-1">
                      <span className="text-[11px] uppercase tracking-wider text-[#60351F]">
                        {prod.category}
                      </span>
                      <h3 className="font-semibold text-base">{prod.subtitle}</h3>
                      <p className="text-xs text-[#60351F]/65 line-clamp-2 mt-0.5">
                        {prod.description}
                      </p>
                      <p className="text-sm font-bold mt-2">
                        {formatPrice(prod.price)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCartOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end"
            onClick={() => setIsCartOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#FFF4D2] border-l border-[#63351D]/15 h-full p-6 flex flex-col justify-between text-[#60351F] shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#63351D]/15">
                  <h2 className="text-lg font-bold tracking-wide">
                    {isCheckingOut
                      ? 'Delivery Details'
                      : `Your Cookie Box (${totalCartItems})`}
                  </h2>
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setIsCheckingOut(false);
                      setPhoneError('');
                    }}
                    className="w-9 h-9 rounded-full bg-[#63351D]/10 hover:bg-[#63351D]/20 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {orderReceipt ? (
                  <div className="py-12 text-center space-y-3" role="status">
                    <h3 className="text-xl font-bold">Order received</h3>
                    <p>Your order is being worked on.</p>
                    <p className="text-xs break-all">Reference: {orderReceipt}</p>
                    <button className="px-5 py-2 rounded-full bg-[#F4CF70]" onClick={() => { setOrderReceipt(''); setIsCartOpen(false); }}>Done</button>
                  </div>
                ) : cart.length === 0 ? (
                  <div className="py-16 text-center space-y-3">
                    <p className="text-[#60351F]/65 text-sm">
                      Your cookie box is currently empty.
                    </p>
                    <button
                      onClick={() => {
                        setIsCartOpen(false);
                        if (canCustomize) setActiveView('customize');
                      }}
                      disabled={!canCustomize}
                      className="px-5 py-2.5 rounded-full bg-[#F4CF70] text-[#241309] text-xs font-semibold cursor-pointer"
                    >
                      Build a Custom Cookie
                    </button>
                  </div>
                ) : isCheckingOut ? (
                  <form
                    onSubmit={handleCheckoutSubmit}
                    className="mt-4 space-y-3.5 max-h-[75vh] overflow-y-auto pr-1"
                  >
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-[#60351F]/75 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g., Rafik Benali"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#63351D]/10 border border-[#63351D]/15 text-sm text-[#60351F] placeholder:text-[#60351F]/40 focus:outline-none focus:border-[#F3C677]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-[#60351F]/75 mb-1">
                        Phone Number (Algeria) *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={customerPhone}
                        onChange={(e) => {
                          setCustomerPhone(e.target.value);
                          if (phoneError) setPhoneError('');
                        }}
                        placeholder="05XX XX XX XX / 06XX / 07XX"
                        className={`w-full px-3.5 py-2.5 rounded-xl bg-[#63351D]/10 border text-sm text-[#60351F] placeholder:text-[#60351F]/40 focus:outline-none ${
                          phoneError
                            ? 'border-red-400 focus:border-red-400'
                            : 'border-[#63351D]/15 focus:border-[#F3C677]'
                        }`}
                      />
                      {phoneError && (
                        <p className="text-xs text-red-300 mt-1 leading-snug">
                          {phoneError}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-[#60351F]/75 mb-1">
                        Location / Address *
                      </label>
                      <input
                        type="text"
                        name="location"
                        required
                        value={customerLocation}
                        onChange={(e) => setCustomerLocation(e.target.value)}
                        placeholder="e.g., Annaba - Centre Ville"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#63351D]/10 border border-[#63351D]/15 text-sm text-[#60351F] placeholder:text-[#60351F]/40 focus:outline-none focus:border-[#F3C677]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-[#60351F]/75 mb-1">
                        More Details (Optional)
                      </label>
                      <textarea
                        name="details"
                        rows={3}
                        value={customerDetails}
                        onChange={(e) => setCustomerDetails(e.target.value)}
                        placeholder="Delivery instructions, gift note, preferred time..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#63351D]/10 border border-[#63351D]/15 text-sm text-[#60351F] placeholder:text-[#60351F]/40 focus:outline-none focus:border-[#F3C677] resize-none"
                      />
                    </div>

                    <div className="p-3 rounded-2xl bg-[#63351D]/5 border border-[#63351D]/10 flex items-center justify-between text-sm">
                      <span className="text-[#60351F]/75">
                        Total ({totalCartItems} {totalCartItems === 1 ? 'item' : 'items'})
                      </span>
                      <span className="font-bold text-[#60351F]">
                        {formatPrice(totalCartPrice)}
                      </span>
                    </div>

                    {checkoutError && <p role="alert" className="text-red-800">{checkoutError}</p>}
                    <div className="flex items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsCheckingOut(false);
                          setPhoneError('');
                        }}
                        className="px-4 py-3 rounded-full border border-[#63351D]/20 text-xs font-semibold hover:bg-[#63351D]/10 transition cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        disabled={orderSubmitted}
                        type="submit"
                        className="flex-1 py-3 rounded-full bg-[#F4CF70] text-[#241309] font-semibold text-sm hover:brightness-105 transition cursor-pointer"
                      >
                        {orderSubmitted ? 'Sending Order...' : 'Confirm & Send Order'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="mt-4 space-y-3 max-h-[62vh] overflow-y-auto pr-1">
                    {cart.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center gap-3 p-3 rounded-2xl bg-[#63351D]/5 border border-[#63351D]/10"
                      >
                        <CookieVisual
                          imageSrc={item.image}
                          alt={item.name}
                          visualConfig={item.visualConfig}
                          isThumbnail
                          className="w-14 h-14 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold truncate">
                            {item.name}
                          </h4>
                          <p className="text-xs text-[#60351F]/60 truncate">
                            {item.variant}
                          </p>
                          <p className="text-xs font-semibold text-[#60351F] mt-1">
                            {formatPrice((item.price * item.quantity))}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 bg-[#63351D]/5 rounded-full px-2 py-1">
                          <button
                            onClick={() => updateCartQty(item.key, -1)}
                            className="w-6 h-6 rounded-full hover:bg-[#63351D]/10 flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-semibold w-4 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQty(item.key, 1)}
                            className="w-6 h-6 rounded-full hover:bg-[#63351D]/10 flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {cart.length > 0 && !isCheckingOut && (
                <div className="pt-4 border-t border-[#63351D]/15 space-y-4">
                  <div className="flex items-center justify-between text-base font-bold">
                    <span>Subtotal</span>
                    <span className="text-[#60351F]">
                      {formatPrice(totalCartPrice)}
                    </span>
                  </div>
                  <button
                    onClick={() => setIsCheckingOut(true)}
                    className="w-full py-3.5 rounded-full bg-[#F4CF70] text-[#241309] font-semibold text-sm hover:brightness-105 transition cursor-pointer"
                  >
                    Checkout Warm Box
                  </button>
                </div>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
