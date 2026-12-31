import type { StaticImageData } from 'next/image';
import type { ReactNode } from 'react';

type Props = { image: StaticImageData; still?: StaticImageData; alt: string; children?: ReactNode };

/** A picture in a post, with an optional caption. Import the image file in the post, so that its address works wherever the blog is served from.
    For an animated image, `still` is the picture shown to readers who have asked their device for less motion. */
export function Figure({ image, still, alt, children }: Props) {
  return (
    <figure>
      <picture>
        {still && <source media="(prefers-reduced-motion: reduce)" srcSet={still.src} />}
        <img src={image.src} width={image.width} height={image.height} alt={alt} loading="lazy" decoding="async" />
      </picture>
      {children && <figcaption className="mt-3 text-[16px] leading-[1.45] text-muted italic">{children}</figcaption>}
    </figure>
  );
}
