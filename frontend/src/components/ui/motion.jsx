import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  animate,
  motion,
  MotionGlobalConfig,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';

// En développement uniquement : ?sans-animation fige les animations (captures d'écran, tests).
if (import.meta.env.DEV && typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('sans-animation')) {
  MotionGlobalConfig.skipAnimations = true;
}

// Courbe « laboratoire » : départ franc, arrivée très douce.
export const EASE = [0.22, 1, 0.36, 1];

/* -----------------------------------------------------------------------------
   Reveal — apparition au défilement (fondu + léger glissement + mise au point)
----------------------------------------------------------------------------- */
export function Reveal({
  as = 'div',
  delay = 0,
  y = 8,
  blur = false,
  duration = 0.35,
  amount = 'some',
  className = '',
  children,
  ...rest
}) {
  const Component = motion[as] || motion.div;
  const reduce = useReducedMotion();
  return (
    <Component
      data-reveal=""
      className={className}
      initial={reduce ? false : { opacity: 0.85, y, filter: blur ? 'blur(1px)' : 'none' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount }}
      transition={{ duration: reduce ? 0 : duration, delay: reduce ? 0 : delay, ease: EASE }}
      {...rest}
    >
      {children}
    </Component>
  );
}

/* -----------------------------------------------------------------------------
   Stagger / StaggerItem — apparition en cascade d'une liste
----------------------------------------------------------------------------- */
const staggerParent = (stagger, delay) => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

const staggerChild = {
  hidden: { opacity: .9, y: 5 },
  visible: { opacity: 1, y: 0, transition: { duration: .3, ease: EASE } },
};

export function Stagger({ as = 'div', stagger = 0.04, delay = 0, amount = 'some', className = '', children, ...rest }) {
  const Component = motion[as] || motion.div;
  const reduce = useReducedMotion();
  return (
    <Component
      data-reveal=""
      className={className}
      variants={staggerParent(reduce ? 0 : stagger, reduce ? 0 : delay)}
      initial={reduce ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount }}
      {...rest}
    >
      {children}
    </Component>
  );
}

export function StaggerItem({ as = 'div', className = '', children, ...rest }) {
  const Component = motion[as] || motion.div;
  return (
    <Component data-reveal="" className={className} variants={staggerChild} {...rest}>
      {children}
    </Component>
  );
}

/* -----------------------------------------------------------------------------
   SplitWords — les mots montent un à un depuis une ligne de masque
   `parts` : [{ text, className }] pour mêler romain et italique.
----------------------------------------------------------------------------- */
export function SplitWords({ parts, delay = 0, stagger = 0.025, className = '' }) {
  const reduce = useReducedMotion();
  const segments = typeof parts === 'string' ? [{ text: parts }] : parts;
  if (reduce) return <span className={className}>{segments.map((segment, i) => segment.br
    ? <br key={i} className={segment.className} />
    : <span key={i} className={`${segment.className || ''} ${segment.wrap || ''}`}>{segment.text}{' '}</span>)}</span>;
  let index = 0;
  return (
    <span className={className}>
      {segments.map((segment, segmentIndex) => {
        if (segment.br) return <br key={`br-${segmentIndex}`} className={segment.className} />;
        const words = segment.text.split(' ').filter(Boolean);
        const Wrapper = segment.wrap ? 'span' : React.Fragment;
        return (
          <Wrapper key={segmentIndex} {...(segment.wrap ? { className: segment.wrap } : {})}>
            {words.map((word, wordIndex) => {
              const current = index++;
              return (
                <React.Fragment key={`${segmentIndex}-${wordIndex}`}>
                  <span className="-mx-[0.12em] -mb-[0.28em] -mt-[0.1em] inline-block overflow-hidden px-[0.12em] pb-[0.28em] pt-[0.1em] align-bottom">
                    <motion.span
                      className={`inline-block ${segment.className || ''}`}
                      initial={{ y: '12%', opacity: .84 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: .4, delay: delay + current * stagger, ease: EASE }}
                    >
                      {word}
                    </motion.span>
                  </span>
                  {' '}
                </React.Fragment>
              );
            })}
          </Wrapper>
        );
      })}
    </span>
  );
}

/* -----------------------------------------------------------------------------
   FocusImage — photo qui « fait la mise au point » (flou → net) puis
   glisse légèrement au défilement (parallaxe).
----------------------------------------------------------------------------- */
export function FocusImage({
  image,
  className = '',
  imgClassName = '',
  parallax = 7,
  priority = false,
  sizes = '(min-width: 1024px) 50vw, 100vw',
  zoomOnHover = false,
}) {
  const wrapper = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: wrapper, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${parallax}%`, `${parallax}%`]);
  const enableParallax = parallax > 0 && !reduce;

  if (!image) return null;
  const position = /\b(absolute|fixed)\b/.test(className) ? '' : 'relative';

  return (
    <div ref={wrapper} className={`${position} overflow-hidden bg-ink-900/10 ${className}`}>
      <motion.div
        className="absolute inset-x-0"
        style={enableParallax ? { y, top: `-${parallax}%`, bottom: `-${parallax}%` } : { top: 0, bottom: 0 }}
      >
        <motion.img
          src={image.src}
          srcSet={image.srcSet}
          sizes={sizes}
          width={image.width}
          height={image.height}
          alt={image.alt || ''}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchpriority={priority ? 'high' : undefined}
          className={`h-full w-full object-cover ${zoomOnHover ? 'transition-transform duration-[1.2s] ease-lab group-hover:scale-[1.045]' : ''} ${imgClassName}`}
          style={image.position ? { objectPosition: image.position } : undefined}
          initial={reduce || priority ? false : { opacity: .88, scale: 1.025 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: reduce ? 0 : .4, ease: EASE }}
        />
      </motion.div>
    </div>
  );
}

/* -----------------------------------------------------------------------------
   Figure — photo + légende « Fig. 0X — … »
----------------------------------------------------------------------------- */
export function Figure({ image, number, className = '', frameClassName = 'aspect-[4/5]', priority, sizes, parallax, captionClassName = '' }) {
  if (!image) return null;
  return (
    <figure className={className}>
      <FocusImage image={image} className={`rounded-frame ${frameClassName}`} priority={priority} sizes={sizes} parallax={parallax} />
      {image.caption ? (
        <figcaption className={`figure-caption mt-3 flex gap-3 ${captionClassName}`}>
          {number ? <span className="shrink-0 whitespace-nowrap text-ink-900">Fig. {String(number).padStart(2, '0')}</span> : null}
          <span>{image.caption}</span>
        </figcaption>
      ) : null}
    </figure>
  );
}

/* -----------------------------------------------------------------------------
   Pencil — dessin au crayon qui apparaît comme s'il était tracé (balayage)
----------------------------------------------------------------------------- */
export function Pencil({ drawing, className = '', imgClassName = '', delay = 0, light = false }) {
  const reduce = useReducedMotion();
  if (!drawing) return null;
  return (
    <div
      data-reveal=""
      className={`pointer-events-none select-none ${className}`}
      style={{ aspectRatio: `${drawing.width} / ${drawing.height}` }}
    >
        <motion.img
          src={drawing.src}
          alt={drawing.alt || ''}
          width={drawing.width}
          height={drawing.height}
          loading="lazy"
          decoding="async"
          className={`h-full w-full object-contain ${light ? 'pencil-light' : 'pencil'} ${imgClassName}`}
          initial={reduce ? false : { opacity: .9 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: reduce ? 0 : .3, delay: reduce ? 0 : delay }}
        />
    </div>
  );
}

/* -----------------------------------------------------------------------------
   Counter — chiffre qui défile jusqu'à sa valeur quand il devient visible
----------------------------------------------------------------------------- */
export function Counter({ value, duration = 1.6, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(reduce ? value : 0);

  useEffect(() => {
    if (!inView) return undefined;
    if (reduce) { setDisplay(value); return undefined; }
    const controls = animate(0, value, {
      duration,
      ease: EASE,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, value, duration, reduce]);

  return <span ref={ref} className={`tabular-nums ${className}`}>{display}</span>;
}

/* -----------------------------------------------------------------------------
   Marquee — bandeau qui défile lentement (pause au survol)
----------------------------------------------------------------------------- */
export function Marquee({ items, className = '', itemClassName = '' }) {
  // items : chaînes ou { label, to } (lien interne vers une leçon).
  const row = (hidden) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((raw) => {
        const item = typeof raw === 'string' ? { label: raw } : raw;
        return (
          <li key={item.label} className={`flex items-center whitespace-nowrap ${itemClassName}`}>
            {item.to ? (
              <Link
                to={item.to}
                tabIndex={hidden ? -1 : undefined}
                className="link-draw transition-colors duration-300 hover:text-biogy-700"
                title={`Ouvrir le cours : ${item.label}`}
              >
                {item.label}
              </Link>
            ) : <span>{item.label}</span>}
            <svg viewBox="0 0 16 16" className="mx-7 h-3 w-3 shrink-0 opacity-50" aria-hidden="true">
              <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="8" cy="8" r="1.6" fill="currentColor" />
            </svg>
          </li>
        );
      })}
    </ul>
  );
  return (
    <div className={`group relative flex overflow-hidden py-1 ${className}`}>
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

/* -----------------------------------------------------------------------------
   DrawPath — tracé SVG qui se dessine
----------------------------------------------------------------------------- */
export function DrawPath({ d, delay = 0, duration = 2, className = '', ...rest }) {
  const reduce = useReducedMotion();
  return (
    <motion.path
      d={d}
      className={className}
      initial={reduce ? { pathLength: 1 } : { pathLength: 0, opacity: 0 }}
      whileInView={{ pathLength: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration, delay, ease: [0.65, 0, 0.35, 1] }}
      {...rest}
    />
  );
}
