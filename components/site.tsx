"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Facebook,
  Instagram,
  MapPin,
  Menu as MenuIcon,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { content, images, videos } from "@/data/site";
import { formatPrice } from "@/data/menu";
import { FoodImage } from "@/components/food-image";
import { ConveyorMenu } from "@/components/sections/conveyor-menu";
import { useReducedMotionPreference } from "@/hooks/use-reduced-motion";

const SignatureScene = dynamic(() => import("@/components/three/signature-scene"), {
  ssr: false,
  loading: () => null,
});
const OfferRopeScene = dynamic(() => import("@/components/three/offer-rope-scene"), {
  ssr: false,
  loading: () => null,
});

const signatureDishes = content.signature.dishes;

function usePageMotion() {
  const reducedMotion = useReducedMotionPreference();

  useEffect(() => {
    if (reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
        gsap.fromTo(
          element,
          { y: 25, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: { trigger: element, start: "top 88%", once: true },
          },
        );
      });
    });
    const onFrame = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", () => ScrollTrigger.update());
    gsap.ticker.add(onFrame);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onFrame);
      lenis.destroy();
      context.revert();
    };
  }, [reducedMotion]);

  return Boolean(reducedMotion);
}

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("#home");
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 24);
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(`#${visible.target.id}`);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.1, 0.4] },
    );
    content.nav.forEach(({ href }) => {
      const section = document.querySelector(href);
      if (section) observer.observe(section);
    });
    return () => {
      window.removeEventListener("scroll", updateScroll);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const focusable = menuRef.current?.querySelectorAll<HTMLElement>("a, button");
    focusable?.item(0).focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (event.key === "Tab" && focusable?.length) {
        const first = focusable.item(0);
        const last = focusable.item(focusable.length - 1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <a className="brand" href="#home" aria-label={`${content.brand.name} ${content.brand.suffix}, ${content.accessibility.brandHome}`}>
        <span>{content.brand.name}</span><small>{content.brand.suffix}</small>
      </a>
      <nav className="desktop-nav" aria-label={content.accessibility.primaryNavigation}>
        {content.nav.map((item) => (
          <a className={active === item.href ? "active" : ""} href={item.href} key={item.href}>
            {item.label}
          </a>
        ))}
      </nav>
      <button
        ref={toggleRef}
        className="menu-toggle"
        type="button"
        aria-label={open ? content.accessibility.closeNavigation : content.accessibility.openNavigation}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <MenuIcon />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id="mobile-navigation"
            className="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={content.accessibility.mobileNavigation}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
          >
            {content.nav.map((item, index) => (
              <motion.a
                href={item.href}
                key={item.href}
                onClick={closeMenu}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.035 }}
              >
                {item.label}<ArrowUpRight size={17} />
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Hero({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <section className="hero" id="home">
      <div className="hero-grain" aria-hidden="true" />
      <div className="hero-visual">
        {reducedMotion ? (
          <FoodImage
            src={images.hero}
            alt={content.hero.imageAlt}
            priority
            className="hero-visual-photo"
            position="center 48%"
            sizes="(max-width: 640px) 100vw, 55vw"
          />
        ) : (
          <video
            className="hero-visual-video"
            src={videos.hero}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            poster={images.hero}
            aria-hidden="true"
            tabIndex={-1}
          />
        )}
        <div className="hero-glow" aria-hidden="true" />
        {!reducedMotion && (
          <>
            <div className="smoke smoke-one" aria-hidden="true" />
            <div className="smoke smoke-two" aria-hidden="true" />
          </>
        )}
      </div>
      <div className="hero-content">
        <p className="eyebrow hero-eyebrow"><span />{content.hero.eyebrow}<span /></p>
        <h1>
          <span className="hero-line">{content.hero.titleLineOne}</span>
          <span className="hero-line hero-title-second">
            {content.hero.titleLineTwo}<span className="period">.</span>
          </span>
        </h1>
        <p className="hero-subtitle">{content.hero.subtitle}</p>
        <div className="hero-actions">
          <a className="button" href="#menu">{content.hero.primaryAction}<ArrowRight size={16} /></a>
        </div>
      </div>
    </section>
  );
}

function Signature({ reducedMotion }: { reducedMotion: boolean }) {
  const [firstDish, setFirstDish] = useState(0);
  const [hoveredDish, setHoveredDish] = useState<string | null>(null);
  const [pinnedDish, setPinnedDish] = useState<string | null>(null);
  const visibleDishes = signatureDishes.slice(firstDish, firstDish + 2);
  const lastFirstDish = Math.max(0, signatureDishes.length - 2);
  const activeDishNumber = pinnedDish ?? hoveredDish;
  const activeIndex = visibleDishes.findIndex((dish) => dish.number === activeDishNumber);
  const activeDish = activeIndex < 0 ? null : visibleDishes[activeIndex];

  const showDishes = (nextIndex: number) => {
    setFirstDish(nextIndex);
    setHoveredDish(null);
    setPinnedDish(null);
  };

  const togglePinnedDish = (dishNumber: string) => {
    if (pinnedDish === dishNumber) {
      setPinnedDish(null);
      setHoveredDish(null);
    } else {
      setPinnedDish(dishNumber);
    }
  };

  const dismissDish = () => {
    setPinnedDish(null);
    setHoveredDish(null);
  };

  return (
    <section className="signature section-cream" id="signature">
      <div className="section-heading" data-reveal>
        <div>
          <h2>{content.signature.title}</h2>
        </div>
        <div className="signature-controls" role="group" aria-label="Signature dish controls">
          <button
            type="button"
            aria-label={content.accessibility.previousDishes}
            onClick={() => showDishes(firstDish === 0 ? lastFirstDish : firstDish - 1)}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            aria-label={content.accessibility.nextDishes}
            onClick={() => showDishes(firstDish >= lastFirstDish ? 0 : firstDish + 1)}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <div className="signature-gallery" data-reveal>
        <div
          className="signature-stage"
          onMouseLeave={() => {
            if (!pinnedDish) setHoveredDish(null);
          }}
          onBlurCapture={(event) => {
            if (
              !pinnedDish
              && event.relatedTarget instanceof Node
              && !event.currentTarget.contains(event.relatedTarget)
            ) {
              setHoveredDish(null);
            }
          }}
        >
          <SignatureScene
            dishes={visibleDishes}
            reducedMotion={reducedMotion}
            activeIndex={activeIndex}
          />
          <motion.div
            key={firstDish}
            className="signature-transition"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.2, 0] }}
            transition={{ duration: 0.42, times: [0, 0.24, 1], ease: "easeInOut" }}
          />
          {process.env.NODE_ENV === "development" && (
            <span className="signature-photo-note">{content.signature.photoNote}</span>
          )}
          <div className="signature-hit-areas" role="group" aria-label="Signature dishes">
            {visibleDishes.map((dish, index) => (
              <button
                className="signature-hit-area"
                key={dish.number}
                type="button"
                aria-label={`${content.signature.viewDish} ${dish.title}. ${content.signature.pricePlaceholder}`}
                aria-pressed={pinnedDish === dish.number}
                onMouseEnter={() => setHoveredDish(dish.number)}
                onFocus={() => setHoveredDish(dish.number)}
                onClick={() => togglePinnedDish(dish.number)}
              >
                <span className="sr-only">{dish.alt}</span>
                {process.env.NODE_ENV === "development" && !dish.image && (
                  <span className="signature-photo-placeholder">FOOD PHOTO NEEDED</span>
                )}
              </button>
            ))}
          </div>
          <AnimatePresence>
            {activeDish && (
              <motion.aside
                key={activeDish.number}
                className={`signature-floating-detail ${activeIndex === 0 ? "is-left" : "is-right"}`}
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 7, scale: 0.98 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <button
                  className="signature-detail-close"
                  type="button"
                  aria-label={content.accessibility.closeDishDetails}
                  onClick={dismissDish}
                >
                  <X size={15} />
                </button>
                <h3>{activeDish.title}</h3>
                <strong>{content.signature.pricePlaceholder}</strong>
                <p>{content.signature.detailsPlaceholder}</p>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function Offers({ reducedMotion }: { reducedMotion: boolean }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  return (
    <section className="offers section-dark" id="offers">
      <div className="section-heading" data-reveal>
        <div>
          <p className="eyebrow"><span />{content.offers.eyebrow}</p>
          <h2>{content.offers.title}<span className="period">.</span></h2>
        </div>
        <p className="heading-note">{content.offers.note}</p>
      </div>
      <div className="offer-rope-stage" data-reveal>
        <OfferRopeScene reducedMotion={reducedMotion} />
        <div className="offer-papers" role="group" aria-label={content.accessibility.chooseFormula}>
          {content.offers.cards.map((offer, index) => (
            <motion.button
              className={`offer-paper ${selectedIndex === index ? "is-selected" : ""}`}
              key={offer.title}
              type="button"
              aria-pressed={selectedIndex === index}
              onClick={() => setSelectedIndex(index)}
              whileHover={{ y: -4, rotate: index === 0 ? -0.5 : 0.5 }}
              whileTap={{ scale: 0.99 }}
              transition={{ type: "spring", stiffness: 280, damping: 24 }}
            >
              <span className="offer-paper-kind">FORMULE</span>
              <strong>{offer.title}</strong>
              <span className="offer-paper-price">{formatPrice(offer.price)}</span>
              <span className="offer-paper-note">{content.offers.detailsPlaceholder}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section className="contact section-dark" id="contact">
      <div className="contact-heading" data-reveal>
        <p className="eyebrow"><span />{content.contact.eyebrow}</p>
        <h2>{content.contact.titleLineOne}<br />{content.contact.titleLineTwo}<span className="period">.</span></h2>
        <p>{content.contact.introduction}</p>
      </div>
      <div className="contact-content" data-reveal>
        <div className="contact-details">
          <div className="contact-item"><span>{content.contact.addressLabel}</span><p>{content.contact.address}</p></div>
          <div className="contact-item"><span>{content.contact.phoneLabel}</span><p>{content.contact.phone}</p></div>
          <div className="contact-item"><span>{content.contact.hoursLabel}</span><p>{content.contact.hours}</p></div>
        </div>
        <div className="map-placeholder">
          <MapPin size={22} strokeWidth={1.4} />
          <span>{content.contact.mapPlaceholder}</span>
          {/* TODO: Replace this card with the client's approved Google Maps iframe embed. */}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <a className="brand footer-brand" href="#home">
          <span>{content.brand.name}</span><small>{content.brand.suffix}</small>
        </a>
        <p>{content.footer.taglineLineOne}<br />{content.footer.taglineLineTwo}</p>
        <nav aria-label={content.accessibility.footerNavigation}>
          {content.nav.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
        </nav>
        <div className="social-links">
          {/* TODO: Replace # with the restaurant's verified social profile URLs. */}
          <a className="social-link" href="#" aria-label={content.accessibility.instagram}><Instagram size={18} /></a>
          <a className="social-link" href="#" aria-label={content.accessibility.facebook}><Facebook size={18} /></a>
          <a className="social-link" href="#" aria-label={content.accessibility.tiktok}><span className="tiktok-mark">♪</span></a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} {content.brand.copyright}</span>
        <span>{content.footer.websiteNote}</span>
        <a href="#home">{content.footer.backToTop}</a>
      </div>
    </footer>
  );
}

export function Site() {
  const reducedMotion = usePageMotion();

  return (
    <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
    <>
      <a className="skip-link" href="#main">{content.accessibility.skipToContent}</a>
      <div className="page-curtain" aria-hidden="true" />
      <Header />
      <main id="main">
        <Hero reducedMotion={reducedMotion} />
        <Signature reducedMotion={reducedMotion} />
        <ConveyorMenu reducedMotion={reducedMotion} />
        <Offers reducedMotion={reducedMotion} />
        <Contact />
      </main>
      <Footer />
    </>
    </MotionConfig>
  );
}
