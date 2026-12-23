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
import brandLogo from '../pics/image.png';


export const BRAND_CONFIG = {
  name: 'FUNCHY.',
  tagline: 'Baked warm, crafted bold',
  currency: 'دج',
  navLinks: [
    { id: 'featured', label: 'Signature Cookies', active: true },
    { id: 'catalog', label: 'All Cookies', active: false },
    { id: 'customize', label: 'Customize Cookies', active: false },
  ],
  socials: [
    {
      name: 'Instagram',
      url: 'https://www.instagram.com/funchycookies?cnvx=YjlkZnYxeTY4Y3A=',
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

export const PRODUCTS = [
  {
    id: 'CLASIC',
    category: 'Signature Bake',
    name: 'البنةهي لي تهدر',
    subtitle: 'CLASIC',
    description:
      'CLASIC.',
    price: 4.5,
    previousPrice: 5.5,
    backgroundColor: '#5B3118',
    spotlightColor: '#D98642',
    accentColor: '#F3C677',
    textColor: '#FFF9F2',
    shadowColor: 'rgba(26, 11, 4, 0.72)',
    variantLabel: 'Select box',
    variants: ['1 pc', '4 pcs', '6 pcs'],
    defaultVariant: '4 pcs',
    image: '',
    thumbnail: '',
    visualConfig: {
      doughFill: '#C98A4B',
      doughHighlight: '#E6AF72',
      doughShadow: '#7A471E',
      chunkFill: '#2C150C',
      chunkHighlight: '#5A311E',
      drizzleFill: '#E59A3C',
    },
  },
  {
    id: 'DOUBLE CHOCO',
    category: 'Double Cocoa',
    name: 'DaRK COOKIES',
    subtitle: 'Midnight Fudge Cookie',
    description:
      'Dutch-processed black cocoa dough packed with molten milk chocolate chunks and finished with flaky Maldon sea salt crystals.',
    price: 4.75,
    previousPrice: 5.75,
    backgroundColor: '#1E1614',
    spotlightColor: '#593A30',
    accentColor: '#F3C677',
    textColor: '#FFF9F2',
    shadowColor: 'rgba(8, 4, 3, 0.85)',
    variantLabel: 'Select box',
    variants: ['1 pc', '4 pcs', '6 pcs'],
    defaultVariant: '4 pcs',
    image: '',
    thumbnail: '',
    visualConfig: {
      doughFill: '#2E1E19',
      doughHighlight: '#4E352D',
      doughShadow: '#160D0B',
      chunkFill: '#120907',
      chunkHighlight: '#3B221B',
      drizzleFill: '#8B5A3C',
    },
  },
  {
    id: 'red-velvet-cream',
    category: 'Limited Batch',
    name: 'RED VELTED',
    subtitle: 'Red Velvet Lava',
    description:
      'Crimson cocoa cookie dough studded with creamy white chocolate drops and a warm vanilla bean cheesecake center.',
    price: 5.0,
    previousPrice: 6.0,
    backgroundColor: '#5C1924',
    spotlightColor: '#C44558',
    accentColor: '#FFD6DC',
    textColor: '#FFF9F2',
    shadowColor: 'rgba(32, 6, 11, 0.75)',
    variantLabel: 'Select box',
    variants: ['1 pc', '4 pcs', '6 pcs'],
    defaultVariant: '4 pcs',
    image: '',
    thumbnail: '',
    visualConfig: {
      doughFill: '#8E2434',
      doughHighlight: '#BA3C4F',
      doughShadow: '#52111B',
      chunkFill: '#FFF6E8',
      chunkHighlight: '#FFFFFF',
      drizzleFill: '#F5E6D3',
    },
  },
  {
    id: 'pistachio-white-choc',
    category: 'Artisan Reserve',
    name: 'Roasted crunch, pure silk',
    subtitle: 'Pistachio White Gold',
    description:
      'Toasted Sicilian pistachio butter cookie loaded with caramelized white chocolate chunks and crushed emerald pistachio nibs.',
    price: 5.25,
    previousPrice: 6.25,
    backgroundColor: '#2B3A26',
    spotlightColor: '#6D8C5E',
    accentColor: '#E5F2C9',
    textColor: '#FFF9F2',
    shadowColor: 'rgba(12, 20, 10, 0.78)',
    variantLabel: 'Select box',
    variants: ['1 pc', '4 pcs', '6 pcs'],
    defaultVariant: '4 pcs',
    image: '',
    thumbnail: '',
    visualConfig: {
      doughFill: '#96A876',
      doughHighlight: '#B8C998',
      doughShadow: '#5B6B42',
      chunkFill: '#F7E9CE',
      chunkHighlight: '#FFFDF8',
      drizzleFill: '#6B8E4E',
    },
  },
];

export const CUSTOMIZER_CONFIG = {
  doughs: [
    {
      id: 'dough-brown-butter',
      name: 'Classic',
      note: 'Toasted nutty vanilla dough',
      price: 3.0,
      doughFill: '#C98A4B',
      doughHighlight: '#E6AF72',
      doughShadow: '#7A471E',
      image: '',
    },
    {
      id: 'dough-double-cocoa',
      name: 'Dark',
      note: 'Rich Dutch-process chocolate',
      price: 3.25,
      doughFill: '#33211B',
      doughHighlight: '#54382F',
      doughShadow: '#170D0A',
      image: '',
    },
    {
      id: 'dough-red-velvet',
      name: 'Red Velvet',
      note: 'Silky cocoa & buttermilk',
      price: 3.5,
      doughFill: '#8E2434',
      doughHighlight: '#BA3C4F',
      doughShadow: '#52111B',
      image: '',
    },
    {
      id: 'dough-pistachio',
      name: 'Pistachio',
      note: 'Sicilian pistachio paste dough',
      price: 3.75,
      doughFill: '#8FA36E',
      doughHighlight: '#B4C793',
      doughShadow: '#55663C',
      image: '',
    },
    {
      id: 'dough-oat-honey',
      name: 'penat butter',
      note: 'Crisp toasted oats & cinnamon',
      price: 3.0,
      doughFill: '#D49E59',
      doughHighlight: '#EBC084',
      doughShadow: '#875B25',
      image: '',
    },
  ],
  chocolates: [
    {
      id: 'choc-dark-70',
      name: 'moment dark',
      note: 'Bold bittersweet chunks',
      price: 1.0,
      chunkFill: '#24110A',
      chunkHighlight: '#4E2A1C',
      image: 'https://palmaryfood.com/wp-content/uploads/2024/06/tablette7.png',
    },
    {
      id: 'choc-milk-creamy',
      name: 'Milk Choco',
      note: 'Smooth Swiss milk pools',
      price: 1.0,
      chunkFill: '#5C331E',
      chunkHighlight: '#854E32',
      image: 'https://palmaryfood.com/wp-content/uploads/2024/06/tablette8.png',
    },
    {
      id: 'choc-white-',
      name: 'White choco',
      note: 'Caramelized blonde white choc',
      price: 1.25,
      chunkFill: '#F5E6CC',
      chunkHighlight: '#FFFDF9',
      image: 'https://palmaryfood.com/wp-content/uploads/2024/06/tablette12.png',
    },
  ],
  toppings: [
    { id: 'top-maldon', name: 'salt', price: 0.0, drizzleFill: '#FFFFFF' },
    { id: 'top-nutella', name: 'morjan clasic', price: 1.25, drizzleFill: '#4A2514' },
    { id: 'top-lotus', name: 'morjan white', price: 1.25, drizzleFill: '#C97B36' },
    { id: 'top-pecan', name: 'caremel tofia', price: 1.0, drizzleFill: '#8C4E27' },
    { id: 'top-pistachio-cream', name: 'Pistachio Cream ', price: 1.5, drizzleFill: '#7BA05B' },
  ],
};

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

function CookieCustomizerView({ onAddCustomToCart, onBackToShowcase }) {
  const validDoughs = useMemo(
    () => CUSTOMIZER_CONFIG.doughs.filter((d) => d && d.id),
    []
  );
  const validChocs = useMemo(
    () => CUSTOMIZER_CONFIG.chocolates.filter((c) => c && c.id),
    []
  );
  const validToppings = useMemo(
    () => CUSTOMIZER_CONFIG.toppings.filter((t) => t && t.id),
    []
  );

  const [selectedDough, setSelectedDough] = useState(validDoughs[0]);
  const [selectedChoc, setSelectedChoc] = useState(validChocs[0]);
  const [selectedToppings, setSelectedToppings] = useState([validToppings[0]]);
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
    return Number(
      (
        (Number(selectedDough?.price) || 0) +
        (Number(selectedChoc?.price) || 0) +
        toppingsSum
      ).toFixed(2)
    );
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
      className="relative z-10 max-w-[1440px] mx-auto w-full px-5 sm:px-10 pt-24 sm:pt-28 pb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
    >
      <div className="lg:col-span-5 flex flex-col items-center justify-center text-center">
        <div className="w-full flex items-center justify-between mb-2">
          <button
            onClick={onBackToShowcase}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest px-3.5 py-2 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Showcase
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-[#F3C677]/20 text-[#F3C677] border border-[#F3C677]/30">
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
          <p className="text-xs uppercase tracking-[0.22em] text-[#F3C677] mb-1">
            Your Custom Recipe
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            {selectedDough?.name}
          </h2>
          <p className="text-sm text-white/75 mt-1">
            With {selectedChoc?.name}
            {selectedToppings.length > 0
              ? ` + ${selectedToppings.map((t) => t.name).join(', ')}`
              : ''}
          </p>
        </div>
      </div>

      <div className="lg:col-span-7 bg-black/30 backdrop-blur-xl border border-white/15 rounded-3xl p-5 sm:p-7 shadow-2xl space-y-6">
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#F3C677] text-[#2B170A] text-xs font-bold flex items-center justify-center">
                1
              </span>
              <h3 className="text-sm sm:text-base font-semibold tracking-wide uppercase">
                Choose Cookie Dough
              </h3>
            </div>
            <span className="text-xs text-white/60">Scroll horizontally →</span>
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
                      ? 'bg-[#F3C677]/20 border-[#F3C677] shadow-[0_0_24px_rgba(243,198,119,0.25)] scale-[1.02]'
                      : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="w-full h-20 rounded-xl bg-black/25 mb-2.5 flex items-center justify-center overflow-hidden p-2 relative">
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
                      <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#F3C677] text-[#2B170A] flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold leading-snug">{dough.name}</p>
                    <p className="text-[11px] text-white/65 line-clamp-1 mt-0.5">{dough.note}</p>
                    <p className="text-xs font-semibold text-[#F3C677] mt-1.5">
                      {BRAND_CONFIG.currency}
                      {(Number(dough.price) || 0).toFixed(2)}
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
              <span className="w-6 h-6 rounded-full bg-[#F3C677] text-[#2B170A] text-xs font-bold flex items-center justify-center">
                2
              </span>
              <h3 className="text-sm sm:text-base font-semibold tracking-wide uppercase">
                Choose Chocolate Melt
              </h3>
            </div>
            <span className="text-xs text-white/60">Scroll horizontally →</span>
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
                      ? 'bg-[#F3C677]/20 border-[#F3C677] shadow-[0_0_24px_rgba(243,198,119,0.25)] scale-[1.02]'
                      : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="w-full h-16 rounded-xl bg-black/25 mb-2.5 flex items-center justify-center overflow-hidden p-2 relative">
                    {choc.image ? (
                      <img
                        src={choc.image}
                        alt={choc.name}
                        className="w-14 h-14 object-contain"
                      />
                    ) : (
                      <div
                        className="w-11 h-11 rounded-2xl rotate-12 shadow-lg border border-white/15"
                        style={{
                          background: `linear-gradient(135deg, ${choc.chunkHighlight}, ${choc.chunkFill})`,
                        }}
                      />
                    )}
                    {isSelected && (
                      <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#F3C677] text-[#2B170A] flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold leading-snug">{choc.name}</p>
                    <p className="text-[11px] text-white/65 line-clamp-1 mt-0.5">{choc.note}</p>
                    <p className="text-xs font-semibold text-[#F3C677] mt-1.5">
                      +{BRAND_CONFIG.currency}
                      {(Number(choc.price) || 0).toFixed(2)}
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
              <span className="w-6 h-6 rounded-full bg-[#F3C677] text-[#2B170A] text-xs font-bold flex items-center justify-center">
                3
              </span>
              <h3 className="text-sm sm:text-base font-semibold tracking-wide uppercase">
                Add Extra Toppings
              </h3>
            </div>
            <span className="text-xs text-white/60">Pick as many as you want</span>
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
                      ? 'bg-[#F3C677]/20 border-[#F3C677] text-white'
                      : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium">
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center border transition ${
                        active
                          ? 'bg-[#F3C677] border-[#F3C677] text-[#2B170A]'
                          : 'border-white/30 bg-transparent'
                      }`}
                    >
                      {active ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Plus className="w-3 h-3" />}
                    </span>
                    {top.name}
                  </span>
                  <span className="text-xs font-semibold text-[#F3C677]">
                    +{BRAND_CONFIG.currency}
                    {(Number(top.price) || 0).toFixed(2)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-black/35 border border-white/15 rounded-full px-2 py-1">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center font-semibold text-sm">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-wider text-white/60">Total</p>
              <p className="text-2xl font-bold text-[#F3C677]">
                {BRAND_CONFIG.currency}
                {(unitPrice * quantity).toFixed(2)}
              </p>
            </div>
          </div>

          <button
            onClick={handleBuildOrder}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#F3C677] text-[#2B170A] font-semibold text-sm hover:brightness-105 active:scale-[0.98] transition shadow-[0_12px_30px_rgba(243,198,119,0.35)] cursor-pointer"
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
  const nextIndex = (currentIndex + 1) % PRODUCTS.length;
  const nextProduct = PRODUCTS[nextIndex];

  useEffect(() => {
    setSelectedVariant(
      activeProduct?.defaultVariant || activeProduct?.variants?.[0] || ''
    );
  }, [currentIndex, activeProduct]);

  const handleNext = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % PRODUCTS.length);
  }, []);

  const handlePrev = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + PRODUCTS.length) % PRODUCTS.length);
  }, []);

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

  const formattedOrderSummary = cart
    .map(
      (item) =>
        `${item.quantity}x ${item.name} (${item.variant}) - ${BRAND_CONFIG.currency}${(
          item.price * item.quantity
        ).toFixed(2)}`
    )
    .join('\n');

  const handleCheckoutSubmit = (e) => {
    const cleanedPhone = customerPhone.replace(/[\s\-().]/g, '');
    if (!algerianPhoneRegex.test(cleanedPhone)) {
      e.preventDefault();
      setPhoneError(
        'Please enter a valid Algerian phone number (e.g., 0550123456, 0661..., 0770..., or +213550123456).'
      );
      return;
    }
    setPhoneError('');
    setOrderSubmitted(true);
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

  const activeBg =
    activeView === 'customize' ? '#3B2010' : activeProduct.backgroundColor;
  const activeSpot =
    activeView === 'customize' ? '#B86E32' : activeProduct.spotlightColor;
  const activeText =
    activeView === 'customize' ? '#FFF9F2' : activeProduct.textColor;

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden flex flex-col justify-between transition-colors duration-700"
      style={{
        backgroundColor: activeBg,
        color: activeText,
        fontFamily:
          "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <div
        className="pointer-events-none fixed inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 52% 48%, ${activeSpot}66 0%, ${activeBg}00 68%)`,
        }}
      />

      <header className="fixed top-0 left-0 right-0 z-30 px-5 sm:px-10 py-5">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          <button
            onClick={() => setActiveView('featured')}
            aria-label={BRAND_CONFIG.name}
            className="flex items-center group cursor-pointer"
          >
            <span className="h-10 w-24 sm:h-11 sm:w-28 rounded-xl overflow-hidden border border-white/20 shadow-lg group-hover:scale-105 transition flex items-center justify-center">
              <img
                src={brandLogo}
                alt={BRAND_CONFIG.name}
                className="w-full h-full object-cover object-[50%_54%] select-none pointer-events-none"
                draggable={false}
              />
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/25 backdrop-blur-xl border border-white/15 shadow-lg">
            {BRAND_CONFIG.navLinks.map((link) => {
              const isActive =
                (link.id === 'featured' && activeView === 'featured') ||
                (link.id === 'customize' && activeView === 'customize');
              return (
                <button
                  key={link.id}
                  onClick={() => {
                    if (link.id === 'catalog') {
                      setIsCatalogOpen(true);
                    } else {
                      setActiveView(link.id);
                    }
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium tracking-wider uppercase transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#F3C677] text-[#2B170A] font-semibold shadow-sm'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() =>
                setActiveView((v) => (v === 'customize' ? 'featured' : 'customize'))
              }
              className="md:hidden px-3.5 py-2 rounded-full text-xs font-semibold bg-[#F3C677] text-[#2B170A] shadow cursor-pointer"
            >
              {activeView === 'customize' ? 'Showcase' : 'Customize'}
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              aria-label="Open shopping bag"
              className="relative w-10 h-10 rounded-full bg-white/12 hover:bg-white/20 backdrop-blur-md border border-white/20 flex items-center justify-center transition cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              {totalCartItems > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#F3C677] text-[#2B170A] text-[11px] font-bold flex items-center justify-center shadow">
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
          />
        ) : (
          <motion.main
            key="featured-showcase"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-10 pt-24 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-4 flex flex-col items-start justify-center space-y-5 order-2 lg:order-1">
              <div className="flex items-center gap-3">
                <button
                  onClick={handlePrev}
                  aria-label="Previous cookie"
                  className="w-10 h-10 rounded-full border border-white/25 bg-white/5 hover:bg-white/15 flex items-center justify-center transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNext}
                  aria-label="Next cookie"
                  className="w-10 h-10 rounded-full border border-white/25 bg-white/5 hover:bg-white/15 flex items-center justify-center transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <span className="text-xs uppercase tracking-[0.2em] text-white/60 ml-1">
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
                  <span className="inline-block text-xs font-semibold uppercase tracking-[0.22em] text-[#F3C677]">
                    {activeProduct.category}
                  </span>
                  <h1 className="text-4xl sm:text-5xl xl:text-[56px] font-bold leading-[1.06] tracking-tight">
                    {activeProduct.name}
                  </h1>
                  <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-md">
                    {activeProduct.description}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={handleAddFeaturedToCart}
                  className="inline-flex items-center gap-3 pl-6 pr-2.5 py-2.5 rounded-full bg-white text-[#241309] font-semibold text-sm hover:scale-[1.02] active:scale-[0.98] transition shadow-xl cursor-pointer"
                >
                  <span>{addedFeedback ? 'Added to Box' : 'Order this box'}</span>
                  <span className="w-8 h-8 rounded-full bg-[#241309] text-white flex items-center justify-center">
                    {addedFeedback ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <ArrowRight className="w-4 h-4" />
                    )}
                  </span>
                </button>

                <button
                  onClick={() => setActiveView('customize')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#F3C677]/50 bg-[#F3C677]/15 text-[#F3C677] hover:bg-[#F3C677] hover:text-[#241309] font-semibold text-sm transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  Customize Cookies
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col items-center justify-center order-1 lg:order-2">
              <div className="relative w-64 h-64 sm:w-80 sm:h-80 xl:w-[410px] xl:h-[410px] flex items-center justify-center">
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
              </div>

              <p className="text-xs sm:text-sm tracking-wide text-white/75 text-center mt-2">
                {activeProduct.subtitle} — {BRAND_CONFIG.tagline}
              </p>
            </div>

            <div className="lg:col-span-3 flex flex-col items-start lg:items-end justify-between space-y-6 order-3">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProduct.id}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.35 }}
                  className="lg:text-right space-y-5 w-full"
                >
                  <div>
                    <div className="text-4xl sm:text-5xl font-bold tracking-tight">
                      {BRAND_CONFIG.currency}
                      {activeProduct.price.toFixed(2)}
                    </div>
                    {activeProduct.previousPrice && (
                      <div className="text-xl sm:text-2xl text-white/45 line-through font-medium mt-0.5">
                        {BRAND_CONFIG.currency}
                        {activeProduct.previousPrice.toFixed(2)}
                      </div>
                    )}
                  </div>

                  {activeProduct.variants && activeProduct.variants.length > 0 && (
                    <div className="space-y-2.5">
                      <p className="text-xs uppercase tracking-[0.18em] text-white/70">
                        {activeProduct.variantLabel || 'Select option'}
                      </p>
                      <div className="flex lg:justify-end gap-2.5">
                        {activeProduct.variants.map((variant) => {
                          const isSelected = selectedVariant === variant;
                          return (
                            <button
                              key={variant}
                              onClick={() => setSelectedVariant(variant)}
                              className={`min-w-[48px] h-11 px-3 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                                isSelected
                                  ? 'bg-white text-[#241309] border-white shadow-lg scale-105'
                                  : 'bg-white/5 text-white/85 border-white/25 hover:bg-white/15'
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

              {nextProduct && (
                <button
                  onClick={handleNext}
                  aria-label={`Next flavor: ${nextProduct.subtitle}`}
                  className="group flex items-center gap-3 p-2.5 pr-4 rounded-2xl bg-white/10 hover:bg-white/18 backdrop-blur-md border border-white/15 transition self-end cursor-pointer"
                >
                  <div className="w-14 h-14 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <CookieVisual
                      imageSrc={nextProduct.thumbnail || nextProduct.image}
                      alt={nextProduct.subtitle}
                      visualConfig={nextProduct.visualConfig}
                      isThumbnail
                      className="w-12 h-12 drop-shadow-md"
                    />
                  </div>
                  <div className="text-left">
                    <span className="block text-[10px] uppercase tracking-widest text-[#F3C677]">
                      Next Flavor
                    </span>
                    <span className="block text-xs font-semibold text-white">
                      {nextProduct.subtitle}
                    </span>
                  </div>
                </button>
              )}
            </div>
          </motion.main>
        )}
      </AnimatePresence>

      <footer className="relative z-20 px-5 sm:px-10 py-5">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4 text-white/75">
            {BRAND_CONFIG.socials.map((soc) => (
              <a
                key={soc.name}
                href={soc.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={soc.name}
                className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center transition"
              >
                <SocialIcon type={soc.icon} />
              </a>
            ))}
          </div>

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
                      ? 'w-7 bg-[#F3C677]'
                      : 'w-2 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </footer>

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
              className="w-full max-w-4xl bg-[#24140C] border border-white/15 rounded-3xl p-6 sm:p-8 text-white shadow-2xl max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#F3C677]">
                    Freshly Baked Daily
                  </p>
                  <h2 className="text-2xl font-bold">All Signature Cookies</h2>
                </div>
                <button
                  onClick={() => setIsCatalogOpen(false)}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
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
                    className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 hover:bg-white/12 border border-white/10 text-left transition cursor-pointer"
                  >
                    <CookieVisual
                      imageSrc={prod.image}
                      alt={prod.subtitle}
                      visualConfig={prod.visualConfig}
                      isThumbnail
                      className="w-20 h-20 shrink-0"
                    />
                    <div className="flex-1">
                      <span className="text-[11px] uppercase tracking-wider text-[#F3C677]">
                        {prod.category}
                      </span>
                      <h3 className="font-semibold text-base">{prod.subtitle}</h3>
                      <p className="text-xs text-white/65 line-clamp-2 mt-0.5">
                        {prod.description}
                      </p>
                      <p className="text-sm font-bold mt-2">
                        {BRAND_CONFIG.currency}
                        {prod.price.toFixed(2)}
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
              className="w-full max-w-md bg-[#1F120B] border-l border-white/15 h-full p-6 flex flex-col justify-between text-white shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-white/15">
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
                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {cart.length === 0 ? (
                  <div className="py-16 text-center space-y-3">
                    <p className="text-white/65 text-sm">
                      Your cookie box is currently empty.
                    </p>
                    <button
                      onClick={() => {
                        setIsCartOpen(false);
                        setActiveView('customize');
                      }}
                      className="px-5 py-2.5 rounded-full bg-[#F3C677] text-[#241309] text-xs font-semibold cursor-pointer"
                    >
                      Build a Custom Cookie
                    </button>
                  </div>
                ) : isCheckingOut ? (
                  <form
                    action="https://formsubmit.co/rafikmhf@gmail.com"
                    method="POST"
                    onSubmit={handleCheckoutSubmit}
                    className="mt-4 space-y-3.5 max-h-[75vh] overflow-y-auto pr-1"
                  >
                    <input
                      type="hidden"
                      name="_subject"
                      value={`New FUNCHY Cookie Order from ${customerName || 'Customer'}`}
                    />
                    <input type="hidden" name="_template" value="table" />
                    <input
                      type="hidden"
                      name="Order_Items"
                      value={formattedOrderSummary}
                    />
                    <input
                      type="hidden"
                      name="Total_Price"
                      value={`${BRAND_CONFIG.currency}${totalCartPrice.toFixed(2)}`}
                    />

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-white/75 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g., Rafik Benali"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#F3C677]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-white/75 mb-1">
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
                        className={`w-full px-3.5 py-2.5 rounded-xl bg-white/10 border text-sm text-white placeholder:text-white/40 focus:outline-none ${
                          phoneError
                            ? 'border-red-400 focus:border-red-400'
                            : 'border-white/15 focus:border-[#F3C677]'
                        }`}
                      />
                      {phoneError && (
                        <p className="text-xs text-red-300 mt-1 leading-snug">
                          {phoneError}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-white/75 mb-1">
                        Location / Address *
                      </label>
                      <input
                        type="text"
                        name="location"
                        required
                        value={customerLocation}
                        onChange={(e) => setCustomerLocation(e.target.value)}
                        placeholder="e.g., Annaba - Centre Ville"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#F3C677]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-white/75 mb-1">
                        More Details (Optional)
                      </label>
                      <textarea
                        name="details"
                        rows={3}
                        value={customerDetails}
                        onChange={(e) => setCustomerDetails(e.target.value)}
                        placeholder="Delivery instructions, gift note, preferred time..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#F3C677] resize-none"
                      />
                    </div>

                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-sm">
                      <span className="text-white/75">
                        Total ({totalCartItems} {totalCartItems === 1 ? 'item' : 'items'})
                      </span>
                      <span className="font-bold text-[#F3C677]">
                        {BRAND_CONFIG.currency}
                        {totalCartPrice.toFixed(2)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsCheckingOut(false);
                          setPhoneError('');
                        }}
                        className="px-4 py-3 rounded-full border border-white/20 text-xs font-semibold hover:bg-white/10 transition cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-3 rounded-full bg-[#F3C677] text-[#241309] font-semibold text-sm hover:brightness-105 transition cursor-pointer"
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
                        className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10"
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
                          <p className="text-xs text-white/60 truncate">
                            {item.variant}
                          </p>
                          <p className="text-xs font-semibold text-[#F3C677] mt-1">
                            {BRAND_CONFIG.currency}
                            {(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 bg-black/30 rounded-full px-2 py-1">
                          <button
                            onClick={() => updateCartQty(item.key, -1)}
                            className="w-6 h-6 rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-semibold w-4 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQty(item.key, 1)}
                            className="w-6 h-6 rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"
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
                <div className="pt-4 border-t border-white/15 space-y-4">
                  <div className="flex items-center justify-between text-base font-bold">
                    <span>Subtotal</span>
                    <span className="text-[#F3C677]">
                      {BRAND_CONFIG.currency}
                      {totalCartPrice.toFixed(2)}
                    </span>
                  </div>
                  <button
                    onClick={() => setIsCheckingOut(true)}
                    className="w-full py-3.5 rounded-full bg-[#F3C677] text-[#241309] font-semibold text-sm hover:brightness-105 transition cursor-pointer"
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