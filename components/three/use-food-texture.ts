"use client";

import { useLayoutEffect } from "react";
import { useTexture } from "@react-three/drei";
import { SRGBColorSpace } from "three";
import type { Texture } from "three";

export function useFoodTexture(image: string): Texture {
  const texture = useTexture(image);

  useLayoutEffect(() => {
    const aspect = texture.image.width / texture.image.height;
    texture.colorSpace = SRGBColorSpace;

    if (aspect > 1) {
      const visibleWidth = 1 / aspect;
      texture.repeat.set(visibleWidth, 1);
      texture.offset.set((1 - visibleWidth) / 2, 0);
    } else {
      const visibleHeight = aspect;
      texture.repeat.set(1, visibleHeight);
      texture.offset.set(0, (1 - visibleHeight) / 2);
    }

    texture.needsUpdate = true;
  }, [texture]);

  return texture;
}
