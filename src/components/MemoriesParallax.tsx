import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CalendarHeart, Sparkles } from 'lucide-react';
import { MemoryCardItem, SiteConfig } from '../types/site';

gsap.registerPlugin(ScrollTrigger);

interface MemoriesParallaxProps {
  config: SiteConfig['memories'];
}

const TiltMemoryCard: React.FC<{ item: MemoryCardItem; index: number }> = ({
  item,
  index,
}) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const isEven = index % 2 === 0;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });

  return (
    <div
      className={`memory-parallax-row relative grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center ${
        isEven ? '' : 'lg:direction-rtl'
      }`}
    >
      {/* Timeline Golden Node (Desktop) */}
      <div className="hidden lg:flex absolute left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-gold-400 border-4 border-[#16040a] shadow-[0_0_20px_rgba(212,175,55,0.9)] z-20" />

      <div
        className={`lg:col-span-6 ${
          isEven ? 'lg:col-start-1 lg:pl-10' : 'lg:col-start-7 lg:pr-10'
        }`}
      >
        <div className="perspective-1200">
          <article
            onPointerMove={handlePointerMove}
            onPointerLeave={resetTilt}
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: 'transform 0.22s ease-out',
            }}
            className="memory-card-inner relative rounded-[2rem] luxury-glass overflow-hidden p-4 sm:p-6 preserve-3d group border border-gold-400/30 hover:border-gold-300/65"
          >
            {/* Dynamic Specular Glare */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
              style={{
                background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 244, 210, 0.16), transparent 55%)`,
              }}
            />

            {/* Card Image */}
            <div className="relative rounded-2xl overflow-hidden aspect-[16/11] bg-obsidian-950 mb-5">
              <img
                src={item.imageUrl}
                alt={item.title}
                loading="lazy"
                className="w-full h-full object-cover object-top transform group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0205]/85 via-transparent to-transparent" />

              <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-obsidian-950/80 backdrop-blur-md border border-gold-400/40 text-gold-200">
                <CalendarHeart className="w-3.5 h-3.5 text-gold-400" />
                <span>{item.date}</span>
              </div>
            </div>

            {/* Card Text */}
            <div className="relative z-10 space-y-2.5 text-right px-1">
              <h3 className="text-xl sm:text-2xl font-extrabold text-gold-gradient">
                {item.title}
              </h3>
              <p className="text-cream-100/90 text-sm sm:text-base leading-relaxed font-normal">
                «{item.quote}»
              </p>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};

export const MemoriesParallax: React.FC<MemoriesParallaxProps> = ({ config }) => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.memory-card-inner');
      cards.forEach((card, i) => {
        gsap.fromTo(
          card,
          {
            y: 65,
            opacity: 0,
            scale: 0.95,
          },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.95,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 86%',
              toggleActions: 'play none none reverse',
            },
          }
        );

        // Subtle continuous parallax float on scroll
        gsap.to(card, {
          yPercent: i % 2 === 0 ? -5 : -8,
          ease: 'none',
          scrollTrigger: {
            trigger: card,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.1,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [config.items]);

  return (
    <section
      id="section-memories"
      ref={sectionRef}
      className="relative py-24 sm:py-32 px-4 sm:px-8 lg:px-16 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-20">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm bg-crimson-950/80 border border-gold-500/35 text-gold-200 mb-4">
            <Sparkles className="w-3.5 h-3.5 text-gold-400" />
            {config.badge}
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-gold-gradient leading-tight mb-4">
            {config.title}
          </h2>
          <p className="text-cream-200/80 text-sm sm:text-base leading-relaxed">
            {config.subtitle}
          </p>
        </div>

        {/* Parallax Timeline Container */}
        <div className="relative space-y-10 sm:space-y-14">
          {/* Glowing Golden Central Line on Desktop */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-6 bottom-6 left-1/2 -translate-x-1/2 w-[2px] bg-gradient-to-b from-transparent via-gold-400/55 to-transparent"
          />

          {config.items.map((item, idx) => (
            <TiltMemoryCard key={item.id} item={item} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
};
