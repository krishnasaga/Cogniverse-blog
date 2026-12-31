import type { StaticImageData } from 'next/image';
import type { ReactNode } from 'react';

type Props = { image: StaticImageData; alt: string; children?: ReactNode };

/** A picture in a post, with an optional caption. Import the image file in the post, so that its address works wherever the blog is served from. */
export function Figure({ image, alt, children }: Props) {
  return (
    <figure>
      <img src={image.src} width={image.width} height={image.height} alt={alt} loading="lazy" decoding="async" />
      {children && <figcaption className="mt-3 text-[16px] leading-[1.45] text-muted italic">{children}</figcaption>}
    </figure>
  );
}
