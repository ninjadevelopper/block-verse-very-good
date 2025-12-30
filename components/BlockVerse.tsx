
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Button } from './ui/Button';
import { Skeleton } from './ui/Skeleton';
import { cn } from '../lib/utils';
import { 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  RotateCcw, 
  Sun,
  Moon
} from 'lucide-react';

const TOTAL_BLOCKS = 110;
const LIGHT_DEFAULT = '#E5E7EB';
const DARK_DEFAULT = '#1e293b';
const PAINT_COLOR = '#4ADE80';

type BlockType = {
  id: number;
  color: string;
};

// Component to render background stars
const StarBackground: React.FC<{ active: boolean }> = ({ active }) => {
  const stars = useMemo(() => {
    return Array.from({ length: 150 }).map((_, i) => ({
      id: i,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      size: `${Math.random() * 2 + 1}px`,
      duration: `${Math.random() * 3 + 2}s`,
      delay: `${Math.random() * 5}s`,
    }));
  }, []);

  return (
    <div className={cn("stars-container", active && "active")}>
      {stars.map((star) => (
        <div
          key={star.id}
          className="star"
          style={{
            top: star.top,
            left: star.left,
            width: star.size,
            height: star.size,
            // @ts-ignore
            '--duration': star.duration,
            animationDelay: star.delay,
          }}
        />
      ))}
    </div>
  );
};

const BlockVerse: React.FC = () => {
  const [isMounted, setIsMounted] = useState(false);
  const [blocks, setBlocks] = useState<BlockType[]>([]);
  const [isOrderReversed, setIsOrderReversed] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const defaultColor = theme === 'light' ? LIGHT_DEFAULT : DARK_DEFAULT;

  // Initialize blocks
  useEffect(() => {
    const timer = setTimeout(() => {
      const initialBlocks = Array.from({ length: TOTAL_BLOCKS }, (_, i) => ({
        id: i + 1,
        color: defaultColor,
      }));
      setBlocks(initialBlocks);
      setIsMounted(true);
    }, 600);

    const handleScroll = () => {
      setHasScrolled(window.scrollY > 100);
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Sync block colors when theme changes if they are still at default
  useEffect(() => {
    if (isMounted) {
      setBlocks(current => current.map(block => {
        const prevDefault = theme === 'dark' ? LIGHT_DEFAULT : DARK_DEFAULT;
        if (block.color === prevDefault) {
          return { ...block, color: defaultColor };
        }
        return block;
      }));
    }
  }, [theme, defaultColor, isMounted]);

  const handleBlockClick = useCallback((id: number) => {
    setBlocks(current =>
      current.map(block =>
        block.id === id
          ? { ...block, color: block.color === defaultColor ? PAINT_COLOR : defaultColor }
          : block
      )
    );
  }, [defaultColor]);

  const resetAll = useCallback(() => {
    setBlocks(blocks.map(b => ({ ...b, color: defaultColor })));
  }, [blocks, defaultColor]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const blockRows = useMemo(() => {
    const rows: { row: BlockType[]; index: number }[] = [];
    let tempBlocks = [...blocks];

    if (isOrderReversed) {
      tempBlocks = tempBlocks.slice().reverse();
    }

    const totalRows = Math.ceil(TOTAL_BLOCKS / 2);

    for (let i = 0; i < tempBlocks.length; i += 2) {
      const pair = tempBlocks.slice(i, i + 2);
      const loopRowIndex = Math.floor(i / 2) + 1;
      const displayIndex = isOrderReversed ? loopRowIndex : totalRows - loopRowIndex + 1;

      rows.push({
        row: pair,
        index: displayIndex
      });
    }

    return rows.slice().reverse();
  }, [blocks, isOrderReversed]);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const scrollToBottom = () => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });

  if (!isMounted) {
    return <BlockGridSkeleton totalBlocks={TOTAL_BLOCKS} />;
  }

  const isDark = theme === 'dark';

  return (
    <div className={cn(
      "relative min-h-screen pb-24 transition-colors duration-500",
      isDark ? "bg-[#090A0F] text-slate-100" : "bg-slate-50 text-slate-900"
    )}>
      <StarBackground active={isDark} />

      {/* Header - More Compact & Centralized Title */}
      <header className={cn(
        "sticky top-0 z-30 w-full backdrop-blur-xl border-b px-4 py-3 transition-all duration-500",
        isDark ? "bg-slate-950/60 border-white/10" : "bg-white/80 border-slate-200"
      )}>
        <div className="flex flex-col items-center justify-center w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
             <h1 className={cn(
              "text-2xl md:text-3xl font-bold tracking-tight select-none flex items-center gap-2",
              isDark ? "text-white" : "text-slate-950"
            )}>
              <span className={cn(
                "bg-clip-text text-transparent bg-gradient-to-r",
                isDark 
                  ? "from-emerald-400 via-green-300 to-cyan-400" 
                  : "from-green-600 via-emerald-700 to-teal-800"
              )}>
                BLOCK
              </span>
              <span className={cn(
                "font-mono text-lg md:text-xl tracking-widest font-light uppercase opacity-80",
                isDark ? "text-slate-400" : "text-slate-500"
              )}>
                Verse
              </span>
            </h1>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-green-500/20 bg-green-500/5 mt-0.5">
             <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500"></span>
            </span>
            <span className={cn("text-[7px] font-bold uppercase tracking-[0.2em]", isDark ? "text-green-400" : "text-green-700")}>System Online</span>
          </div>
        </div>
      </header>

      {/* Floating Controls Left - Reset and Order */}
      <div className="fixed top-20 left-6 z-40 flex flex-col gap-3">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={resetAll}
          aria-label="Reset All"
          className={cn(
            "flex items-center justify-center transition-all w-11 h-11 shadow-lg rounded-2xl border-2 hover:scale-105 active:scale-95", 
            isDark ? "bg-slate-900/90 backdrop-blur-md border-white/10 hover:bg-slate-800 text-white" : "bg-white border-slate-200 hover:bg-slate-50 text-slate-900"
          )}
        >
          <RotateCcw className="w-5 h-5" />
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => setIsOrderReversed(!isOrderReversed)}
          aria-label="Toggle Order"
          className={cn(
            "flex items-center justify-center transition-all w-11 h-11 shadow-lg rounded-2xl border-2 hover:scale-105 active:scale-95", 
            isDark ? "bg-slate-900/90 backdrop-blur-md border-white/10 hover:bg-slate-800 text-white" : "bg-white border-slate-200 hover:bg-slate-50 text-slate-900"
          )}
        >
          <ArrowUpDown className="w-5 h-5" />
        </Button>
      </div>

      {/* Floating Controls Right - Theme Toggle "Bola" */}
      <div className="fixed top-20 right-6 z-40">
        <Button 
          variant="icon" 
          size="sm" 
          onClick={toggleTheme} 
          aria-label="Alternar Tema"
          className={cn(
            "transition-all duration-500 shadow-2xl w-14 h-14 rounded-full border-4 hover:scale-110 active:scale-90", 
            isDark 
              ? "bg-white border-slate-900 text-slate-900 hover:bg-slate-100" 
              : "bg-slate-950 border-white text-white hover:bg-slate-900"
          )}
        >
          {isDark ? <Sun className="h-6 w-6" /> : <Moon className="h-6 w-6" />}
        </Button>
      </div>

      {/* Main Grid Content */}
      <main className="max-w-4xl mx-auto py-12 px-4 flex flex-col items-center">
        <div className={cn(
          "flex flex-col gap-4 sm:gap-6 transition-all duration-1000",
          isMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        )}>
          {blockRows.map(({ row, index: rowIndex }) => (
            <div key={`row-${rowIndex}`} className="flex items-center gap-6 group">
              <span className={cn(
                "font-mono text-lg font-bold w-10 text-right pr-2 transition-colors duration-300",
                isDark ? "text-slate-600 group-hover:text-green-400" : "text-slate-400 group-hover:text-slate-900"
              )}>
                {rowIndex.toString().padStart(2, '0')}
              </span>
              <div className="grid grid-cols-2 gap-4 sm:gap-6">
                {row.map((block) => (
                  <div
                    key={block.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Block ${block.id}`}
                    onClick={() => handleBlockClick(block.id)}
                    className={cn(
                      "w-28 h-28 sm:w-36 sm:h-36 rounded-2xl shadow-sm cursor-pointer transition-all duration-300",
                      "hover:scale-[1.05] active:scale-95 border-2",
                      isDark 
                        ? block.color === PAINT_COLOR 
                          ? "border-green-400 shadow-[0_0_20px_rgba(74,222,128,0.4)]" 
                          : "border-white/5 hover:border-white/20"
                        : block.color === PAINT_COLOR
                          ? "border-green-300 ring-4 ring-green-50/50"
                          : "border-transparent hover:border-slate-300"
                    )}
                    style={{ backgroundColor: block.color }}
                  >
                    <div className="w-full h-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <span className={cn(
                        "font-mono text-[10px] px-2 py-0.5 rounded-full backdrop-blur-md border",
                        isDark ? "text-white bg-black/40 border-white/10" : "text-slate-500 bg-white/50 border-slate-200"
                      )}>
                        #{block.id}
                      </span>
                    </div>
                  </div>
                ))}
                {row.length === 1 && <div className="w-28 h-28 sm:w-36 sm:h-36" />}
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Scroll to bottom button */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-3">
        {hasScrolled && (
          <Button 
            variant="icon" 
            size="icon" 
            onClick={scrollToTop} 
            className={cn("animate-in fade-in slide-in-from-bottom-2", isDark ? "bg-slate-800 text-white" : "bg-white text-slate-900")}
          >
            <ArrowUp className="h-6 w-6" />
          </Button>
        )}
        <Button 
          variant="icon" 
          size="icon" 
          onClick={scrollToBottom}
          className={cn(isDark ? "bg-slate-800 text-white" : "bg-white text-slate-900 shadow-xl")}
        >
          <ArrowDown className="h-6 w-6" />
        </Button>
      </div>

      {/* Left Bottom Stats */}
      <div className="fixed bottom-6 left-6 z-40 hidden sm:block">
        <div className={cn(
          "backdrop-blur-md p-3 rounded-2xl border shadow-2xl flex items-center gap-3 transition-all",
          isDark ? "bg-slate-950/60 border-white/10" : "bg-white border-slate-200"
        )}>
          <div className="flex gap-1.5">
             <div className={cn("w-4 h-4 rounded-sm transition-colors", isDark ? "bg-slate-700" : "bg-slate-200")}></div>
             <div className={cn("w-4 h-4 rounded-sm bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.6)]")}></div>
          </div>
          <p className={cn("text-xs font-medium", isDark ? "text-slate-300" : "text-slate-600")}>
            <span className="font-bold">{blocks.filter(b => b.color === PAINT_COLOR).length}</span> of <span className="font-bold">{TOTAL_BLOCKS}</span> discovered
          </p>
        </div>
      </div>
    </div>
  );
};

interface SkeletonProps {
  totalBlocks: number;
}

const BlockGridSkeleton: React.FC<SkeletonProps> = ({ totalBlocks }) => {
  const rows = Array.from({ length: Math.ceil(totalBlocks / 2) });
  const totalRows = rows.length;

  return (
    <div className="min-h-screen flex flex-col items-center bg-slate-50">
      <div className="w-full h-16 bg-white border-b border-slate-200 mb-12 flex items-center px-6 justify-between">
        <Skeleton className="h-8 w-32 bg-slate-200" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-16 bg-slate-200" />
          <Skeleton className="h-8 w-16 bg-slate-200" />
        </div>
      </div>
      <div className="flex flex-col gap-6">
        {rows.slice(0, 10).map((_, index) => (
          <div key={`skeleton-row-${index}`} className="flex items-center gap-6 opacity-60">
            <span className="font-mono text-lg font-bold text-slate-300 w-10 text-right pr-2">
              {(totalRows - index).toString().padStart(2, '0')}
            </span>
            <div className="grid grid-cols-2 gap-6">
              <Skeleton className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl bg-slate-200" />
              <Skeleton className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl bg-slate-200" />
            </div>
          </div>
        ))}
        <div className="text-slate-400 text-sm font-medium animate-pulse text-center py-8">
          Calibrating Universe...
        </div>
      </div>
    </div>
  );
};

export default BlockVerse;
