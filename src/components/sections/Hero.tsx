"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Aperture, Camera } from "lucide-react";
import { cn, publicContainerClass } from "@/lib/utils";

const SOFT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface CollageItem {
  src: string;
  alt: string;
  isCenter?: boolean;
  wrapperClassName: string;
  imageClassName: string;
  entrance: {
    initial: { opacity: number; scale?: number; x?: number; y?: number };
    delay: number;
  };
  float: {
    amplitude: string;
    duration: string;
    delay: string;
  };
  parallax: {
    x: number;
    y: number;
  };
  hover?: {
    y: number;
  };
}

const collageImages: CollageItem[] = [
  {
    src: "/images/papyrusphoto_com/e25feb2b5060aa54.webp",
    alt: "Wedding couple portrait by Frame Studio",
    isCenter: true,
    wrapperClassName:
      "absolute inset-[8%_9%_12%_8%] h-[58%] sm:inset-[10%_12%_12%_10%] sm:h-[60%] lg:inset-[10%_12%_10%_9%] lg:h-[68%]",
    imageClassName:
      "h-full w-full rounded-[28px] object-cover transition-[filter] duration-300 group-hover:brightness-[1.03]",
    entrance: {
      initial: { opacity: 0, scale: 0.94 },
      delay: 0.2,
    },
    float: {
      amplitude: "-7px",
      duration: "6.2s",
      delay: "1s",
    },
    parallax: {
      x: 8,
      y: 6,
    },
  },
  {
    src: "/images/images_unsplash_com/edf5c6a497498b2f.jpg",
    alt: "Wedding photography detail",
    wrapperClassName:
      "absolute right-[2%] top-[5%] h-[58%] w-[38%] rotate-[-4deg] sm:h-[60%] sm:w-[40%] lg:h-[68%]",
    imageClassName:
      "h-full w-full rounded-[28px] border-[3px] border-white/80 object-cover shadow-[0_24px_50px_rgba(17,24,39,0.16)] transition-shadow duration-300 group-hover:shadow-[0_32px_64px_rgba(17,24,39,0.22)]",
    entrance: {
      initial: { opacity: 0, x: 26 },
      delay: 0.36,
    },
    float: {
      amplitude: "-9px",
      duration: "5.4s",
      delay: "1.15s",
    },
    parallax: {
      x: -14,
      y: -10,
    },
    hover: {
      y: -6,
    },
  },
  {
    src: "/images/papyrusphoto_com/f57982ec16290649.webp",
    alt: "Graduation portrait",
    wrapperClassName:
      "absolute left-[3%] bottom-[4%] h-[58%] w-[34%] rotate-[3deg] sm:h-[60%] sm:w-[36%] lg:h-[68%]",
    imageClassName:
      "h-full w-full rounded-[28px] border-[3px] border-white/80 object-cover shadow-[0_24px_50px_rgba(17,24,39,0.16)] transition-shadow duration-300 group-hover:shadow-[0_32px_64px_rgba(17,24,39,0.22)]",
    entrance: {
      initial: { opacity: 0, y: 26 },
      delay: 0.52,
    },
    float: {
      amplitude: "-6px",
      duration: "6.8s",
      delay: "1.3s",
    },
    parallax: {
      x: 12,
      y: -12,
    },
    hover: {
      y: -5,
    },
  },
];

interface HeroStat {
  label: string;
  target: number;
  decimals: number;
  suffix: string;
  finalDisplay: string;
}

const heroStats: HeroStat[] = [
  {
    label: "Klien Puas",
    target: 500,
    decimals: 0,
    suffix: "+",
    finalDisplay: "500+",
  },
  {
    label: "Pengalaman",
    target: 10,
    decimals: 0,
    suffix: " Thn",
    finalDisplay: "10 Thn",
  },
  {
    label: "Sesi Foto",
    target: 2.5,
    decimals: 1,
    suffix: "K+",
    finalDisplay: "2.5K+",
  },
];

const goldenParticles = [
  {
    className: "top-[6%] left-[12%] h-1.5 w-1.5 bg-[#C6A969]",
    style: {
      "--particle-x": "6px",
      "--particle-y": "-12px",
      "--particle-duration": "8.5s",
      "--particle-delay": "0.2s",
    } as CSSProperties,
  },
  {
    className: "top-[16%] right-[44%] h-1 w-1 bg-[#F5E6C4]",
    style: {
      "--particle-x": "-8px",
      "--particle-y": "-10px",
      "--particle-duration": "7.6s",
      "--particle-delay": "1.1s",
    } as CSSProperties,
  },
  {
    className: "top-[42%] left-[4%] h-1.5 w-1.5 bg-[#C6A969]/80",
    style: {
      "--particle-x": "8px",
      "--particle-y": "10px",
      "--particle-duration": "9.4s",
      "--particle-delay": "0.6s",
    } as CSSProperties,
  },
  {
    className: "bottom-[18%] right-[6%] h-1 w-1 bg-[#C6A969]",
    style: {
      "--particle-x": "-6px",
      "--particle-y": "-14px",
      "--particle-duration": "8.2s",
      "--particle-delay": "1.7s",
    } as CSSProperties,
  },
  {
    className: "hidden sm:block top-[58%] right-[4%] h-1.5 w-1.5 bg-[#F5E6C4]",
    style: {
      "--particle-x": "-10px",
      "--particle-y": "8px",
      "--particle-duration": "10.2s",
      "--particle-delay": "0.9s",
    } as CSSProperties,
  },
  {
    className: "hidden sm:block bottom-[8%] left-[42%] h-1 w-1 bg-[#C6A969]/90",
    style: {
      "--particle-x": "10px",
      "--particle-y": "-8px",
      "--particle-duration": "9s",
      "--particle-delay": "2.2s",
    } as CSSProperties,
  },
  {
    className: "hidden sm:block top-[8%] right-[14%] h-1 w-1 bg-[#F5E6C4]",
    style: {
      "--particle-x": "-7px",
      "--particle-y": "11px",
      "--particle-duration": "7.8s",
      "--particle-delay": "1.4s",
    } as CSSProperties,
  },
];

interface AnimatedStatValueProps {
  stat: HeroStat;
  delay: number;
  isInView: boolean;
  shouldReduceMotion: boolean;
}

function AnimatedStatValue({
  stat,
  delay,
  isInView,
  shouldReduceMotion,
}: AnimatedStatValueProps) {
  const [display, setDisplay] = useState(
    `${(0).toFixed(stat.decimals)}${stat.suffix}`
  );
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (shouldReduceMotion || !isInView || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    const controls = animate(0, stat.target, {
      duration: 1.25,
      delay,
      ease: SOFT_EASE,
      onUpdate: (latest) => {
        const formatted =
          stat.decimals > 0
            ? latest.toFixed(stat.decimals)
            : Math.round(latest).toString();
        setDisplay(`${formatted}${stat.suffix}`);
      },
      onComplete: () => {
        setDisplay(stat.finalDisplay);
      },
    });

    return () => controls.stop();
  }, [delay, isInView, shouldReduceMotion, stat]);

  return (
    <span className="text-[22px] font-bold tracking-[-0.04em] text-[#111827] tabular-nums sm:text-[24px]">
      {shouldReduceMotion ? stat.finalDisplay : display}
    </span>
  );
}

interface CollageCardProps {
  item: CollageItem;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  enableParallax: boolean;
  shouldReduceMotion: boolean;
  isCompactViewport: boolean;
}

function CollageCard({
  item,
  pointerX,
  pointerY,
  enableParallax,
  shouldReduceMotion,
  isCompactViewport,
}: CollageCardProps) {
  const parallaxX = useTransform(
    pointerX,
    [-1, 1],
    enableParallax ? [-item.parallax.x, item.parallax.x] : [0, 0]
  );
  const parallaxY = useTransform(
    pointerY,
    [-1, 1],
    enableParallax ? [-item.parallax.y, item.parallax.y] : [0, 0]
  );

  const floatStyle = {
    "--hero-float-y": item.float.amplitude,
    "--hero-float-duration": item.float.duration,
    animationDelay: item.float.delay,
  } as CSSProperties;

  const initialProps = shouldReduceMotion
    ? false
    : isCompactViewport
      ? { opacity: 0, y: 12 }
      : item.entrance.initial;

  const animateProps = { opacity: 1, scale: 1, x: 0, y: 0 };

  const hoverAnimation =
    shouldReduceMotion || item.isCenter || !item.hover
      ? undefined
      : {
        scale: 1.03,
        y: item.hover.y,
        transition: { duration: 0.3, ease: SOFT_EASE },
      };

  return (
    <div className={cn(item.wrapperClassName, "group z-10")}>
      <motion.div
        style={enableParallax ? { x: parallaxX, y: parallaxY } : undefined}
        className="h-full w-full"
      >
        <motion.div
          initial={initialProps}
          animate={animateProps}
          transition={{
            duration: shouldReduceMotion ? 0 : isCompactViewport ? 0.55 : 0.8,
            delay: shouldReduceMotion ? 0 : item.entrance.delay,
            ease: SOFT_EASE,
          }}
          whileHover={hoverAnimation}
          className="h-full w-full"
        >
          <div className="hero-float-card relative h-full w-full" style={floatStyle}>
            {item.isCenter ? (
              <div className="relative h-full w-full overflow-hidden rounded-[28px]">
                <img
                  src={item.src}
                  alt={item.alt}
                  className={item.imageClassName}
                />

                <div
                  aria-hidden="true"
                  className="hero-light-reflection pointer-events-none absolute -inset-y-1/3 -left-1/2 w-[55%]"
                />

                <div
                  aria-hidden="true"
                  className="hero-autofocus-frame pointer-events-none absolute inset-4 sm:inset-6"
                >
                  <span className="absolute top-0 left-0 h-3.5 w-3.5 border-t-[1.5px] border-l-[1.5px] border-[#C6A969]/75 sm:h-4 sm:w-4" />
                  <span className="absolute top-0 right-0 h-3.5 w-3.5 border-t-[1.5px] border-r-[1.5px] border-[#C6A969]/75 sm:h-4 sm:w-4" />
                  <span className="absolute bottom-0 left-0 h-3.5 w-3.5 border-b-[1.5px] border-l-[1.5px] border-[#C6A969]/75 sm:h-4 sm:w-4" />
                  <span className="absolute right-0 bottom-0 h-3.5 w-3.5 border-r-[1.5px] border-b-[1.5px] border-[#C6A969]/75 sm:h-4 sm:w-4" />
                </div>
              </div>
            ) : (
              <img
                src={item.src}
                alt={item.alt}
                className={item.imageClassName}
              />
            )}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default function Hero() {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [isDesktopFinePointer, setIsDesktopFinePointer] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(false);
  const statsRef = useRef<HTMLDivElement>(null);
  const isStatsInView = useInView(statsRef, { once: true, amount: 0.3 });

  const rawPointerX = useMotionValue(0);
  const rawPointerY = useMotionValue(0);
  const smoothPointerX = useSpring(rawPointerX, {
    stiffness: 120,
    damping: 24,
    mass: 0.6,
  });
  const smoothPointerY = useSpring(rawPointerY, {
    stiffness: 120,
    damping: 24,
    mass: 0.6,
  });
  const groupRotateX = useTransform(smoothPointerY, [-1, 1], [2.5, -2.5]);
  const groupRotateY = useTransform(smoothPointerX, [-1, 1], [-2.5, 2.5]);

  useEffect(() => {
    const desktopQuery = window.matchMedia(
      "(min-width: 1024px) and (pointer: fine)"
    );
    const compactQuery = window.matchMedia("(max-width: 639px)");

    const updateMedia = () => {
      setIsDesktopFinePointer(desktopQuery.matches);
      setIsCompactViewport(compactQuery.matches);
    };

    updateMedia();
    desktopQuery.addEventListener("change", updateMedia);
    compactQuery.addEventListener("change", updateMedia);

    return () => {
      desktopQuery.removeEventListener("change", updateMedia);
      compactQuery.removeEventListener("change", updateMedia);
    };
  }, []);

  const enableParallax = isDesktopFinePointer && !shouldReduceMotion;

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!enableParallax || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const normalizedX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const normalizedY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    rawPointerX.set(Math.max(-1, Math.min(1, normalizedX)));
    rawPointerY.set(Math.max(-1, Math.min(1, normalizedY)));
  };

  const handlePointerLeave = () => {
    rawPointerX.set(0);
    rawPointerY.set(0);
  };

  return (
    <section
      id="beranda"
      onPointerMove={enableParallax ? handlePointerMove : undefined}
      onPointerLeave={enableParallax ? handlePointerLeave : undefined}
      className="relative w-full overflow-x-clip bg-[#FFFFFF] pt-[96px] pb-[96px] lg:pt-[120px] lg:min-h-screen"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Orb 1 – kiri atas, bergerak ke tengah */}
        <div
          className="hero-bg-orb-1 absolute left-[5%] top-[0%] h-[600px] w-[600px] rounded-full blur-[90px]"
          style={{
            background:
              "radial-gradient(circle, rgba(214,173,85,0.45) 0%, rgba(233,201,140,0.32) 42%, transparent 70%)",
          }}
        />
        {/* Orb 2 – tengah-kiri, bergerak ke tengah-bawah */}
        <div
          className="hero-bg-orb-2 absolute left-[22%] top-[25%] h-[550px] w-[550px] rounded-full blur-[80px]"
          style={{
            background:
              "radial-gradient(circle, rgba(255,236,190,0.55) 0%, rgba(214,173,85,0.30) 42%, transparent 68%)",
          }}
        />
        {/* Orb 3 – bawah kanan, mengisi area kanan bawah */}
        <div
          className="hero-bg-orb-3 absolute bottom-[0%] right-[10%] h-[500px] w-[500px] rounded-full blur-[100px]"
          style={{
            background:
              "radial-gradient(circle, rgba(233,201,140,0.48) 0%, rgba(255,248,232,0.36) 48%, transparent 72%)",
          }}
        />
        {/* Orb 4 – kanan atas, aura lebar di belakang kolase */}
        <div
          className="hero-bg-orb-1 absolute right-[0%] top-[0%] h-[700px] w-[700px] rounded-full blur-[110px]"
          style={{
            animationDelay: "-5s",
            background:
              "radial-gradient(circle, rgba(214,173,85,0.30) 0%, rgba(233,201,140,0.20) 44%, transparent 70%)",
          }}
        />
        {/* Diagonal sweep beam – menyapu seluruh Hero */}
        <div
          className="hero-bg-sweep pointer-events-none absolute -left-[5%] top-[0%] h-full w-[70%] origin-top-left blur-[70px]"
          style={{
            background:
              "linear-gradient(130deg, transparent 0%, rgba(214,173,85,0.18) 30%, rgba(255,243,210,0.26) 52%, rgba(214,173,85,0.12) 72%, transparent 100%)",
          }}
        />
      </div>

      <div className={cn(publicContainerClass, "relative z-10")}>
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col items-start lg:col-span-5">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.65,
                delay: 0,
                ease: SOFT_EASE,
              }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white/90 px-3.5 py-1.5 text-[13px] font-medium tracking-[0.16em] text-[#111827] uppercase"
            >
              <Camera className="h-4 w-4 text-[#C6A969]" strokeWidth={2} />
              <span>Premium Photography</span>
            </motion.div>

            <motion.h1
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.75,
                delay: shouldReduceMotion ? 0 : 0.14,
                ease: SOFT_EASE,
              }}
              className="text-[38px] font-bold leading-[1.08] tracking-[-0.04em] text-[#111827] sm:text-[48px] lg:text-[62px]"
            >
              Abadikan Momen <br />
              <span className="font-light italic text-[#6B7280]">Berharga Anda.</span>
            </motion.h1>

            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.75,
                delay: shouldReduceMotion ? 0 : 0.28,
                ease: SOFT_EASE,
              }}
              className="mt-6 max-w-[560px] text-[17px] font-normal leading-[1.7] text-[#4B5563]"
            >
              Frame Studio merupakan pilihan tepat untuk mengabadikan momen
              berharga dengan layanan fotografi yang profesional dan mudah dipesan.
            </motion.p>

            <div
              ref={statsRef}
              className="mt-12 flex w-full max-w-[560px] items-center gap-8 sm:gap-10"
            >
              {heroStats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.65,
                    delay: shouldReduceMotion ? 0 : 0.42 + index * 0.14,
                    ease: SOFT_EASE,
                  }}
                  className="flex min-w-0 flex-col gap-1"
                >
                  <AnimatedStatValue
                    stat={stat}
                    delay={0.42 + index * 0.14}
                    isInView={isStatsInView}
                    shouldReduceMotion={shouldReduceMotion}
                  />
                  <span className="text-[12px] font-medium text-[#6B7280] sm:text-[14px]">
                    {stat.label}
                  </span>
                </motion.div>
              ))}
            </div>

            <motion.div
              aria-hidden="true"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.7,
                delay: shouldReduceMotion ? 0 : 0.72,
                ease: SOFT_EASE,
              }}
              className="mt-8 flex w-full max-w-[420px] items-center gap-3 sm:mt-10"
            >
              <Aperture
                className="h-3.5 w-3.5 shrink-0 text-[#C6A969]"
                strokeWidth={1.6}
              />
              <span className="shrink-0 text-[10px] font-medium tracking-[0.26em] text-[#6B7280] uppercase sm:text-[11px]">
                Moments in Focus
              </span>
              <div className="relative flex h-4 flex-1 items-center overflow-x-clip">
                <div className="hero-focus-line h-px w-full bg-gradient-to-r from-[#C6A969]/60 via-[#E5DEC9] to-transparent" />
                <div className="hero-focus-dot pointer-events-none absolute inset-0">
                  <span className="absolute top-1/2 left-0 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-[#C6A969] shadow-[0_0_8px_rgba(198,169,105,0.85)]" />
                </div>
              </div>
            </motion.div>
          </div>

          <div className="relative lg:col-span-7">
            <motion.div
              style={
                enableParallax
                  ? {
                    rotateX: groupRotateX,
                    rotateY: groupRotateY,
                    transformPerspective: 1200,
                  }
                  : undefined
              }
              className="relative mx-auto h-[430px] w-full max-w-[620px] overflow-visible sm:h-[520px] lg:h-[700px]"
            >
              <div className="absolute inset-[4%_2%_2%_2%] z-0 rounded-[30px] bg-[#F5F2EC] shadow-[0_30px_80px_rgba(15,23,42,0.08)]" />

              <motion.div
                aria-hidden="true"
                initial={shouldReduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 1,
                  ease: SOFT_EASE,
                }}
                className="hero-ambient-container pointer-events-none absolute -inset-[8%] z-[1] overflow-visible"
              >
                <div
                  className="hero-ambient-base absolute inset-[8%] rounded-full blur-[95px]"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 50%, rgba(214,173,85,0.52) 0%, rgba(233,201,140,0.42) 38%, rgba(252,246,232,0.34) 64%, transparent 82%)",
                  }}
                />
                <div
                  className="hero-ambient-spotlight absolute top-[-2%] right-[-4%] h-[78%] w-[78%] rounded-full blur-[78px]"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 50%, rgba(214,173,85,0.62) 0%, rgba(226,174,82,0.44) 36%, rgba(233,201,140,0.28) 60%, transparent 78%)",
                  }}
                />
                <div
                  className="hero-ambient-secondary absolute bottom-[-4%] left-[-4%] h-[70%] w-[70%] rounded-full blur-[110px]"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 50%, rgba(233,201,140,0.56) 0%, rgba(255,248,232,0.48) 44%, transparent 76%)",
                  }}
                />
              </motion.div>

              {goldenParticles.map((particle, index) => (
                <span
                  key={index}
                  aria-hidden="true"
                  style={particle.style}
                  className={cn(
                    "hero-particle pointer-events-none absolute z-10 rounded-full blur-[0.5px]",
                    particle.className
                  )}
                />
              ))}

              {collageImages.map((image) => (
                <CollageCard
                  key={image.alt}
                  item={image}
                  pointerX={smoothPointerX}
                  pointerY={smoothPointerY}
                  enableParallax={enableParallax}
                  shouldReduceMotion={shouldReduceMotion}
                  isCompactViewport={isCompactViewport}
                />
              ))}

              <div className="pointer-events-none absolute left-[-2%] top-8 z-20 flex origin-top-left -rotate-90 items-center gap-2 text-[10px] font-medium tracking-[0.28em] text-[#C6A969] uppercase sm:text-[11px]">
                <span className="h-px w-8 bg-[#C6A969]/70" />
                Frame
              </div>

              <div className="pointer-events-none absolute right-3 bottom-8 z-20 flex items-center gap-2.5 text-[9px] font-medium tracking-[0.24em] text-[#111827]/70 uppercase sm:bottom-10 sm:right-6 sm:text-[10px]">
                <span className="text-[#C6A969]">01</span>
                <span className="h-px w-9 bg-[#111827]/20 sm:w-12" />
                Capturing Your Moments
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}