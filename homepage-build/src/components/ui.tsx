import type { AnchorHTMLAttributes, ReactNode } from "react";
import { SITE_URL } from "../content/contact";
import type { Photo } from "../content/images";
import { useIsPreview } from "../lib/hooks";
import { cn } from "../utils/cn";

type SiteLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

/**
 * One link component for everything.
 * - In-page (#…), tel: and mailto: links behave normally.
 * - Third-party links (WhatsApp, Telegram, maps…) open in a new tab.
 * - Links to other denjeno.com pages open in the same tab on the real site,
 *   and in a new tab when this build is viewed as a preview elsewhere.
 */
export function SiteLink({ href, children, ...rest }: SiteLinkProps) {
  const preview = useIsPreview();
  const isSitePage = href.startsWith(SITE_URL);
  const isThirdParty = /^https?:/i.test(href) && !isSitePage;
  const newTab = isThirdParty || (isSitePage && preview);
  return (
    <a href={href} {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : null)} {...rest}>
      {children}
    </a>
  );
}


type PictureProps = {
  photo: Photo;
  alt: string;
  /** Tailwind aspect-ratio class for the frame, e.g. "aspect-[4/3]". */
  ratio: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  priority?: boolean;
};

/** Reserve the frame and load repository assets directly, including without JavaScript. */
export function Picture({ photo, alt, ratio, className, imgClassName, eager, priority }: PictureProps) {
  return (
    <span className={cn("relative block overflow-hidden bg-linen", ratio, className)}>
      <img src={photo.remote} alt={alt} width={photo.w} height={photo.h}
        loading={eager ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined}
        srcSet={priority ? "images/home-responsive/home-kitchen-neoclassic-800-hero.webp 800w, images/home-kitchen-neoclassic.webp 1000w" : undefined}
        sizes={priority ? "(min-width:1200px) 560px, (min-width:1024px) 47vw, calc(100vw - 32px)" : undefined}
        decoding="async" className={cn("absolute inset-0 size-full object-cover", imgClassName)} />
    </span>
  );
}

type SectionIntroProps = {
  eyebrow?: string;
  title: string;
  titleId?: string;
  children?: ReactNode;
  className?: string;
};

/** Eyebrow + H2, with optional lead content underneath. */
export function SectionIntro({ eyebrow, title, titleId, children, className }: SectionIntroProps) {
  return (
    <div className={cn("max-w-3xl", className)}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2 id={titleId} className={cn("h-section", eyebrow && "mt-3")}>
        {title}
      </h2>
      {children}
    </div>
  );
}

/** Small label above a card title. */
export function Over({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-[0.8125rem] leading-6 font-semibold text-brass-deep", className)}>{children}</p>;
}
