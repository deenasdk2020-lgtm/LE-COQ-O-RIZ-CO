"use client";

import { AnimatePresence, motion } from "motion/react";
import dynamic from "next/dynamic";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { content, images } from "@/data/site";
import { formatPrice, menu } from "@/data/menu";
import type { ConveyorMenuItem } from "@/data/menu";
import { useReducedMotionPreference } from "@/hooks/use-reduced-motion";

const ConveyorSceneCanvas = dynamic(() => import("@/components/three/conveyor-scene"), {
  ssr: false,
  loading: () => <div className="conveyor-3d-loading" aria-hidden="true" />,
});

const categoryImages: Record<string, string | null> = {
  Formules: images.hero,
  Plats: images.chickenPortion,
  Accompagnements: images.rice,
  Boissons: null,
};

const items = menu.flatMap((category) =>
  category.items.map((item) => ({
    ...item,
    category: category.name,
    image: categoryImages[category.name] ?? null,
  })),
);

type ConveyorItem = ConveyorMenuItem;

export function ConveyorMenu({ reducedMotion }: { reducedMotion: boolean }) {
  const systemReducedMotion = useReducedMotionPreference();
  const shouldReduceMotion = reducedMotion || systemReducedMotion;
  const [selectedItem, setSelectedItem] = useState<ConveyorItem | null>(null);
  const [hoveredItem, setHoveredItem] = useState<ConveyorItem | null>(null);
  const activeItem = selectedItem ?? hoveredItem;
  const detailRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selectedItem) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedItem(null);
        setHoveredItem(null);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [selectedItem]);

  const selectItem = (item: ConveyorItem) => {
    if (selectedItem?.name === item.name && selectedItem.category === item.category) {
      setSelectedItem(null);
      setHoveredItem(null);
      return;
    }
    setSelectedItem(item);
    setHoveredItem(null);
  };

  const closeDetails = () => {
    setSelectedItem(null);
    setHoveredItem(null);
  };

  const showHoveredItem = (item: ConveyorItem | null) => {
    setHoveredItem(item);
  };

  const moveDetailCard = (event: ReactPointerEvent<HTMLDivElement>) => {
    const card = detailRef.current;
    const stage = stageRef.current;
    if (!activeItem || !card || !stage) return;
    const bounds = stage.getBoundingClientRect();
    const cardBounds = card.getBoundingClientRect();
    const halfWidth = Math.min(cardBounds.width / 2, bounds.width / 2 - 12);
    const halfHeight = cardBounds.height / 2;
    const x = Math.max(halfWidth + 8, Math.min(event.clientX - bounds.left, bounds.width - halfWidth - 8));
    const y = Math.max(halfHeight + 8, Math.min(event.clientY - bounds.top, bounds.height - halfHeight - 8));
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
  };

  return (
    <section className="conveyor-menu section-dark" id="menu">
      <h2 className="sr-only" id="menu-heading">{content.menu.title}</h2>

      <div
        ref={stageRef}
        className="conveyor-stage"
        role="region"
        aria-label={content.menu.beltLabel}
        aria-labelledby="menu-heading"
        tabIndex={-1}
        onPointerMove={moveDetailCard}
        onPointerLeave={() => setHoveredItem(null)}
        onClickCapture={(event) => {
          if (!(event.target instanceof HTMLCanvasElement)) return;
          if (hoveredItem) selectItem(hoveredItem);
        }}
      >
        <ConveyorSceneCanvas
          items={items}
          paused={shouldReduceMotion}
          reducedMotion={shouldReduceMotion}
          onSelect={selectItem}
          onHover={showHoveredItem}
        />
        {process.env.NODE_ENV === "development" && (
          <span className="conveyor-asset-note">{content.menu.photoNote}</span>
        )}
        <AnimatePresence>
          {activeItem && (
            <motion.aside
              ref={detailRef}
              key={`${activeItem.category}-${activeItem.name}`}
              className="conveyor-hover-detail"
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 7, scale: 0.98 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {selectedItem && (
                <button
                  className="conveyor-detail-close"
                  type="button"
                  aria-label={content.accessibility.closeDishDetails}
                  onClick={closeDetails}
                >
                  <X size={15} />
                </button>
              )}
              <p className="eyebrow"><span />{activeItem.category}</p>
              <h3>{activeItem.name}</h3>
              <strong>{formatPrice(activeItem.price)}</strong>
              <p>{content.menu.detailsPlaceholder}</p>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
      <div className="sr-only" role="group" aria-label={content.menu.beltLabel}>
        {items.map((item) => (
          <button
            key={`${item.category}-${item.name}`}
            type="button"
            aria-label={`${content.menu.selectPlate} ${item.name}, ${formatPrice(item.price)}`}
            aria-pressed={selectedItem?.name === item.name && selectedItem.category === item.category}
            onFocus={() => showHoveredItem(item)}
            onBlur={() => {
              if (!selectedItem) setHoveredItem(null);
            }}
            onClick={() => selectItem(item)}
          />
        ))}
      </div>
    </section>
  );
}
