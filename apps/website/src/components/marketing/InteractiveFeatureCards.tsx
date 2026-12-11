'use client';

import { useState, type ReactNode, type MouseEvent } from 'react';
import { HiGlobeAlt, HiUserGroup, HiClock, HiArrowRight } from 'react-icons/hi2';
import MobileInfiniteCarousel from './MobileInfiniteCarousel';
import { PRIMARY_PILL_ARROW_CLASS, PRIMARY_PILL_CTA_COMPACT_CLASS } from './SectionCta';

interface FeatureItem {
  id: string;
  icon: ReactNode;
  title: string;
  description: string;
  backTitle: string;
  backDescription: string;
  backImage: string;
  ctaLabel: string;
  onAction: () => void;
}

function FeatureCard3D({ item }: { item: FeatureItem }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, hovering: false });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 14;
    const rx = (0.5 - py) * 14;
    setTilt({
      rx,
      ry,
      mx: px * 100,
      my: py * 100,
      hovering: true,
    });
  };

  const handleMouseEnter = () => {
    setTilt((prev) => ({ ...prev, hovering: true }));
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, mx: 50, my: 50, hovering: false });
  };

  return (
    <div
      className="group relative h-[210px] select-none"
      style={{ perspective: '1000px' }}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseEnter}
      onBlur={handleMouseLeave}
    >
      <div
        className="ge-card-3d-inner relative h-full w-full"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry + (tilt.hovering ? 180 : 0)}deg) scale(${
            tilt.hovering ? 1.02 : 1
          })`,
          transition: 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Front Face */}
        <div
          className="absolute inset-0 flex flex-col justify-center rounded-[16px] border border-[#061B36]/10 bg-white p-5 shadow-[0_10px_28px_-14px_rgba(6,27,54,0.14)] dark:border-white/10 dark:bg-[#0A2242]"
          style={{
            WebkitBackfaceVisibility: 'hidden',
            backfaceVisibility: 'hidden',
            transformStyle: 'preserve-3d',
          }}
        >
          <div style={{ transformStyle: 'preserve-3d' }}>
            <div
              className="mb-3 grid h-11 w-11 place-items-center rounded-[12px] bg-[#FBF0DE] text-[1.3rem] shadow-sm dark:bg-[#201D19]"
              style={{
                transform: 'translateZ(26px)',
                WebkitBackfaceVisibility: 'hidden',
                backfaceVisibility: 'hidden',
              }}
            >
              {item.icon}
            </div>

            <h3
              className="mb-1 font-sans text-[1rem] font-bold leading-[1.15] text-[#061B36] dark:text-[#F2F5FA]"
              style={{
                transform: 'translateZ(18px)',
                WebkitBackfaceVisibility: 'hidden',
                backfaceVisibility: 'hidden',
              }}
            >
              {item.title}
            </h3>

            <p
              className="text-[0.9rem] leading-[1.55] text-[#5B6479] dark:text-[#9FB0CC]"
              style={{
                transform: 'translateZ(10px)',
                WebkitBackfaceVisibility: 'hidden',
                backfaceVisibility: 'hidden',
              }}
            >
              {item.description}
            </p>
          </div>
        </div>

        {/* Back Face (shown on hover) */}
        <div
          className={`absolute inset-0 flex flex-col justify-between rounded-[16px] border border-[#D6952F]/40 bg-gradient-to-br from-[#061B36] to-[#0D2B52] p-5 text-white transition-opacity duration-200 ${
            tilt.hovering
              ? 'pointer-events-auto opacity-100 shadow-[0_20px_42px_-16px_rgba(6,27,54,0.45)]'
              : 'pointer-events-none opacity-0 shadow-none'
          }`}
          style={{
            WebkitBackfaceVisibility: 'hidden',
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Mobile-only background image + dark gradient scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[16px] sm:hidden"
          >
            <img
              src={item.backImage}
              alt=""
              className="h-full w-full object-cover object-center opacity-50"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(105deg, rgba(6,27,54,0.92) 0%, rgba(6,27,54,0.78) 55%, rgba(13,43,82,0.52) 100%)',
              }}
            />
          </div>

          {/* Cursor-following gold 3D spotlight on back face */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[16px] transition-opacity duration-300"
            style={{
              opacity: tilt.hovering ? 1 : 0,
              background: `radial-gradient(240px circle at ${100 - tilt.mx}% ${tilt.my}%, rgba(214, 149, 47, 0.22), transparent 72%)`,
            }}
          />

          <div
            className="relative z-10"
            style={{
              transformStyle: 'preserve-3d',
              WebkitBackfaceVisibility: 'hidden',
              backfaceVisibility: 'hidden',
            }}
          >
            <span
              className="inline-block rounded-full bg-[#D6952F]/20 px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-[#F6D58A]"
              style={{
                transform: 'translateZ(20px)',
                WebkitBackfaceVisibility: 'hidden',
                backfaceVisibility: 'hidden',
              }}
            >
              {item.title}
            </span>
            <h4
              className="mt-2 font-sans text-[1.02rem] font-bold text-white"
              style={{
                transform: 'translateZ(24px)',
                WebkitBackfaceVisibility: 'hidden',
                backfaceVisibility: 'hidden',
              }}
            >
              {item.backTitle}
            </h4>
            <p
              className="mt-1 text-[0.84rem] leading-relaxed text-[#C9D3EA]"
              style={{
                transform: 'translateZ(14px)',
                WebkitBackfaceVisibility: 'hidden',
                backfaceVisibility: 'hidden',
              }}
            >
              {item.backDescription}
            </p>
          </div>

          <div
            className="relative z-10"
            style={{
              transform: 'translateZ(22px)',
              WebkitBackfaceVisibility: 'hidden',
              backfaceVisibility: 'hidden',
            }}
          >
            <button
              type="button"
              onClick={item.onAction}
              className={`${PRIMARY_PILL_CTA_COMPACT_CLASS} border-[#F0C27B]/75 ${
                tilt.hovering ? '' : '!shadow-none'
              }`}
            >
              <span>{item.ctaLabel}</span>
              <HiArrowRight className={PRIMARY_PILL_ARROW_CLASS} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileFeatureCard({ item, isClone }: { item: FeatureItem; isClone: boolean }) {
  return (
    <div className="relative flex h-[210px] w-full flex-col justify-between overflow-hidden rounded-[16px] border border-[#D6952F]/40 bg-gradient-to-br from-[#061B36] to-[#0D2B52] p-5 text-white shadow-[0_16px_34px_-16px_rgba(6,27,54,0.45)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[16px]"
      >
        <img
          src={item.backImage}
          alt=""
          className="h-full w-full object-cover object-center opacity-50"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(6,27,54,0.92) 0%, rgba(6,27,54,0.78) 55%, rgba(13,43,82,0.52) 100%)',
          }}
        />
      </div>

      <div className="relative z-10">
        <span className="inline-block rounded-full bg-[#D6952F]/20 px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-[#F6D58A]">
          {item.title}
        </span>
        <h4 className="mt-2 font-sans text-[1.02rem] font-bold text-white">{item.backTitle}</h4>
        <p className="mt-1 text-[0.84rem] leading-relaxed text-[#C9D3EA]">{item.backDescription}</p>
      </div>

      <div className="relative z-10">
        <button
          type="button"
          tabIndex={isClone ? -1 : undefined}
          onClick={item.onAction}
          className={`${PRIMARY_PILL_CTA_COMPACT_CLASS} border-[#F0C27B]/75`}
        >
          <span>{item.ctaLabel}</span>
          <HiArrowRight className={PRIMARY_PILL_ARROW_CLASS} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default function InteractiveFeatureCards({
  onScrollTo,
  onOpenOpportunities,
}: {
  onScrollTo: (id: string) => void;
  onOpenOpportunities: () => void;
}) {
  const items: FeatureItem[] = [
    {
      id: 'countries',
      icon: (
        <HiGlobeAlt className="h-5 w-5 text-[#C8943E] dark:text-[#F0C27B]" aria-hidden="true" />
      ),
      title: 'Multiple countries',
      description: "One subscription covers every country in your vault's coverage.",
      backTitle: 'Global & Regional Hubs',
      backDescription: 'Curated roles across UK, UAE, US, Singapore, Europe & APAC.',
      backImage: '/images/hero_slide_global.jpg',
      ctaLabel: 'Explore Countries',
      onAction: () => onScrollTo('countries'),
    },
    {
      id: 'pathways',
      icon: (
        <HiUserGroup className="h-5 w-5 text-[#C8943E] dark:text-[#F0C27B]" aria-hidden="true" />
      ),
      title: 'Direct pathways',
      description: 'Direct hiring-manager or recruiter contacts when provided.',
      backTitle: 'Reach Decision-Makers',
      backDescription: 'Skip noisy job boards and contact hiring teams directly.',
      backImage: '/images/hero_slide_benefits.jpg',
      ctaLabel: 'Try Free Preview',
      onAction: () => onScrollTo('free-preview'),
    },
    {
      id: 'updated',
      icon: <HiClock className="h-5 w-5 text-[#C8943E] dark:text-[#F0C27B]" aria-hidden="true" />,
      title: 'Regularly updated',
      description: 'Expired roles auto-remove so every listing stays active.',
      backTitle: 'Fresh, Active Listings',
      backDescription: 'Continuously refreshed vaults—never waste time on closed roles.',
      backImage: '/images/hero_slide_features.jpg',
      ctaLabel: 'Browse Live Roles',
      onAction: onOpenOpportunities,
    },
  ];

  return (
    <>
      <MobileInfiniteCarousel
        items={items}
        getKey={(item) => item.id}
        durationSeconds={18}
        className="mt-8 sm:hidden -mx-4"
        itemClassName="w-[292px] shrink-0 pr-4 flex"
        ariaLabel="Platform highlights"
        renderItem={(item, _idx, isClone) => <MobileFeatureCard item={item} isClone={isClone} />}
      />

      <div className="mt-10 hidden sm:grid sm:grid-cols-3 gap-5">
        {items.map((item) => (
          <FeatureCard3D key={item.id} item={item} />
        ))}
      </div>
    </>
  );
}
