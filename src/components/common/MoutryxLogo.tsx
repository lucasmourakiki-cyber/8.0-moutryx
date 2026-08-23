import React from 'react';
import moutryxAppIcon from '../../assets/images/moutryx_app_icon_1787273620938.jpg';
import moutryxBrandHero from '../../assets/images/moutryx_brand_hero_1787273632359.jpg';

interface MoutryxLogoProps {
  variant?: 'icon' | 'horizontal' | 'full' | 'banner' | 'compact';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  showPills?: boolean;
  className?: string;
  onClick?: () => void;
}

export const MoutryxLogo: React.FC<MoutryxLogoProps> = ({
  variant = 'horizontal',
  size = 'md',
  showSubtitle = true,
  showPills = false,
  className = '',
  onClick,
}) => {
  const sizeMap = {
    sm: {
      icon: 'w-7 h-7',
      title: 'text-sm tracking-wider',
      sub: 'text-[8px] tracking-widest',
      banner: 'h-16',
    },
    md: {
      icon: 'w-9 h-9',
      title: 'text-base tracking-wider',
      sub: 'text-[9px] tracking-widest',
      banner: 'h-24',
    },
    lg: {
      icon: 'w-12 h-12',
      title: 'text-xl tracking-wider',
      sub: 'text-[11px] tracking-widest',
      banner: 'h-36',
    },
    xl: {
      icon: 'w-16 h-16',
      title: 'text-2xl tracking-widest',
      sub: 'text-xs tracking-[0.25em]',
      banner: 'h-48',
    },
  };

  const currentSize = sizeMap[size];

  if (variant === 'banner') {
    return (
      <div
        onClick={onClick}
        className={`relative overflow-hidden rounded-2xl border border-emerald-500/30 shadow-2xl bg-slate-950 ${className} ${
          onClick ? 'cursor-pointer hover:border-emerald-400/60 transition-all' : ''
        }`}
      >
        <img
          src={moutryxBrandHero}
          alt="MOUTRYX Gestão Aeroagrícola"
          className="w-full h-full object-cover object-center opacity-85"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/70 to-transparent p-6 flex flex-col justify-center">
          <div className="flex items-center gap-3">
            <img
              src={moutryxAppIcon}
              alt="MOUTRYX Icon"
              className="w-14 h-14 rounded-2xl shadow-lg border border-emerald-400/50 object-cover"
              referrerPolicy="no-referrer"
            />
            <div>
              <div className="flex items-baseline">
                <span className="font-black text-2xl sm:text-3xl text-white tracking-wider font-sans">
                  MOUTRY
                </span>
                <span className="font-black text-2xl sm:text-3xl text-[#22c55e] tracking-wider font-sans drop-shadow-[0_0_12px_rgba(34,197,94,0.6)]">
                  X
                </span>
                <span className="text-[10px] text-slate-400 font-bold ml-1 align-super">®</span>
              </div>
              <div className="text-[10px] sm:text-xs font-black uppercase text-[#D8C7A3] tracking-[0.25em] flex items-center gap-1.5">
                <span className="w-4 h-[2px] bg-emerald-500 rounded-full inline-block" />
                GESTÃO AEROAGRÍCOLA
                <span className="w-4 h-[2px] bg-emerald-500 rounded-full inline-block" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'icon') {
    return (
      <div
        onClick={onClick}
        className={`relative group inline-flex items-center justify-center shrink-0 ${className} ${
          onClick ? 'cursor-pointer' : ''
        }`}
      >
        <img
          src={moutryxAppIcon}
          alt="MOUTRYX"
          className={`${currentSize.icon} rounded-xl object-cover shadow-md border border-emerald-500/40 group-hover:border-emerald-400 transition-all`}
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center gap-2.5 select-none ${className} ${
        onClick ? 'cursor-pointer group' : ''
      }`}
    >
      {/* Icon Badge */}
      <div className="relative shrink-0">
        <img
          src={moutryxAppIcon}
          alt="MOUTRYX Icon"
          className={`${currentSize.icon} rounded-xl object-cover shadow-sm border border-emerald-500/40 group-hover:border-emerald-400 transition-all`}
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Typography */}
      <div className="flex flex-col justify-center leading-none">
        <div className="flex items-center">
          <span className={`font-black text-white ${currentSize.title} font-sans group-hover:text-emerald-100 transition-colors`}>
            MOUTRY
          </span>
          <span className={`font-black text-[#22c55e] ${currentSize.title} font-sans drop-shadow-[0_0_8px_rgba(34,197,94,0.5)]`}>
            X
          </span>
          <span className="text-[9px] text-slate-400 font-bold ml-0.5 -mt-1.5">®</span>
        </div>

        {showSubtitle && (
          <span className={`font-bold uppercase text-[#D8C7A3] ${currentSize.sub} tracking-[0.2em] mt-0.5`}>
            Gestão Aeroagrícola
          </span>
        )}

        {showPills && (
          <div className="flex items-center gap-2 mt-1.5 pt-1 border-t border-emerald-500/20 text-[9px] text-slate-300 font-semibold">
            <span className="text-emerald-400">🛸 DRONES</span>
            <span className="text-slate-600">•</span>
            <span className="text-emerald-400">🌾 OPERAÇÕES</span>
            <span className="text-slate-600">•</span>
            <span className="text-emerald-400">📊 RESULTADOS</span>
            <span className="text-slate-600">•</span>
            <span className="text-emerald-400">🧠 IA</span>
          </div>
        )}
      </div>
    </div>
  );
};
