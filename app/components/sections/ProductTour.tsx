"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Icon } from "../Icons";
import { ProductDemo } from "./ProductDemo";

export function ProductTour() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState(false);

  return (
    <div id="product-demo" className="relative mx-auto w-full max-w-[610px] scroll-mt-28 pb-6">
      <button type="button" aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          setPlaying(true);
        }}
        className="group block w-full rounded-2xl text-left">
        {/* Frame the 1320 × 700 workspace in the 1920 × 1080 tour poster, excluding the slide title and captions. */}
        <span className="relative block aspect-[1320/700] overflow-hidden rounded-2xl border-4 border-white bg-white shadow-[0_25px_55px_-16px_#29549955,0_4px_12px_#29549914]">
          <Image
            src="/videos/iso-assistant-demo-20260905-poster.jpg"
            alt=""
            width={1920}
            height={1080}
            priority
            unoptimized
            className="absolute left-1/2 top-1/2 h-auto w-[145.45%] max-w-none -translate-x-1/2 -translate-y-[51.5%]"
          />
        </span>
        <span className="absolute bottom-0 left-1/2 inline-flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full bg-ink py-2 pl-2 pr-5 text-sm font-semibold text-white shadow-lg transition-colors group-hover:bg-brand sm:text-base">
          <svg aria-hidden="true" viewBox="0 0 32 32" className="h-8 w-8"><circle cx="16" cy="16" r="16" fill="white" /><path d="M13 10v12l10-6z" fill="#1858db" /></svg>
          Watch product tour <span className="border-l border-white/30 pl-3 font-normal text-blue-100">1:49</span>
        </span>
      </button>
      <dialog ref={dialog} aria-label="ISO Assistant product tour" onClose={() => setPlaying(false)}
        onClick={event => { if (event.currentTarget === event.target) dialog.current?.close(); }}
        className="m-auto max-h-[95dvh] w-[min(960px,95vw)] rounded-2xl bg-white text-ink backdrop:bg-ink/80">
        <div className="flex items-center justify-between px-4 py-2 font-semibold">
          ISO Assistant product tour
          <button type="button" aria-label="Close tour" className="rounded-lg p-2 hover:bg-mist" onClick={() => dialog.current?.close()}>
            <Icon name="close" />
          </button>
        </div>
        {playing && <ProductDemo autoPlay />}
      </dialog>
    </div>
  );
}
