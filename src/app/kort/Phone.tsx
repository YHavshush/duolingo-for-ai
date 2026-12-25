import Image, { type StaticImageData } from "next/image";
import s from "./Phone.module.css";

type Props = {
  /** A screenshot of 402x786: the screen without status bar and home indicator. */
  src: StaticImageData;
  alt: string;
  sizes: string;
  eager?: boolean;
  /** Set the width here; everything inside scales with it. */
  className?: string;
  /** Colour of the screenshot's top edge, painted behind the status bar. */
  bar?: string;
  /** Colour of its bottom edge, painted behind the home indicator. */
  foot?: string;
};

/** An iPhone drawn in CSS around a real screenshot. */
export function Phone({ src, alt, sizes, eager, className, bar = "#f3f6ff", foot = bar }: Props) {
  return (
    <div className={className ? `${s.phone} ${className}` : s.phone}>
      <div className={s.device}>
        <span aria-hidden="true" className={`${s.key} ${s.action}`} />
        <span aria-hidden="true" className={`${s.key} ${s.up}`} />
        <span aria-hidden="true" className={`${s.key} ${s.down}`} />
        <span aria-hidden="true" className={`${s.key} ${s.power}`} />
        <div className={s.metal}>
          <div className={s.bezel}>
            <div className={s.screen} style={{ background: `linear-gradient(${bar} 50%, ${foot} 50%)` }}>
              <div className={s.status} style={{ background: bar }} aria-hidden="true">
                <span className={s.time}>9:41</span>
                <span className={s.icons}>
                  <svg className={s.signal} viewBox="0 0 18 12">
                    <rect x="0" y="8" width="3" height="4" rx="1" />
                    <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
                    <rect x="10" y="3" width="3" height="9" rx="1" />
                    <rect x="15" y="0" width="3" height="12" rx="1" />
                  </svg>
                  <svg className={s.wifi} viewBox="0 0 16 12">
                    <path d="M8 2.4c2.3 0 4.4.9 6 2.4l1.6-1.6C13.6 1.2 10.9 0 8 0S2.4 1.2.4 3.2L2 4.8c1.6-1.5 3.7-2.4 6-2.4Z" />
                    <path d="M8 6c1.3 0 2.5.5 3.4 1.4L13 5.8C11.7 4.5 9.9 3.7 8 3.7s-3.7.8-5 2.1l1.6 1.6C5.5 6.5 6.7 6 8 6Z" />
                    <path d="M8 12 10.5 9a3.6 3.6 0 0 0-5 0Z" />
                  </svg>
                  <svg className={s.battery} viewBox="0 0 27 13">
                    <rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".4" />
                    <rect x="2" y="2" width="20" height="9" rx="2.2" />
                    <path d="M25 4.3v4.4c.9-.3 1.5-1.2 1.5-2.2s-.6-1.9-1.5-2.2Z" opacity=".45" />
                  </svg>
                </span>
              </div>
              <Image
                src={src}
                alt={alt}
                sizes={sizes}
                loading={eager ? "eager" : undefined}
                fetchPriority={eager ? "high" : undefined}
                className={s.shot}
              />
              <div className={s.home} style={{ background: foot }} aria-hidden="true" />
            </div>
          </div>
          <span className={s.island} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
