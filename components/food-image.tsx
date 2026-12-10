"use client";

import Image from "next/image";
import { useState } from "react";
import { content } from "@/data/site";

type FoodImageProps = {
  src: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
  position?: string;
  sizes?: string;
};

export function FoodImage({
  src,
  alt,
  className = "",
  priority = false,
  position = "center",
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 40vw",
}: FoodImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`image-placeholder ${className}`} role="img" aria-label={alt}>
        <span className="placeholder-mark" aria-hidden="true">✳</span>
        {process.env.NODE_ENV === "development" && (
          <span className="placeholder-label">{content.imagePlaceholder}</span>
        )}
      </div>
    );
  }

  return (
    <div className={`food-image ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        style={{ objectFit: "cover", objectPosition: position }}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
