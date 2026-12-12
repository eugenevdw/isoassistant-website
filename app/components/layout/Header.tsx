"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { siteConfig } from "../../lib/site";
import { RequestDemoLink } from "../RequestDemoLink";
import { TrialLink } from "../TrialLink";
import { Icon } from "../Icons";

const navLinks = [
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" }
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const onDemoPage = pathname === "/request-demo";

  useEffect(() => setOpen(false), [pathname]);

  const navigation = navLinks.map((link) => (
    <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined}
      className="py-2 transition hover:text-brand aria-[current=page]:text-brand">
      {link.label}
    </Link>
  ));

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-white"
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
      onKeyDown={event => {
        if (open && event.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}>
      <div className="mx-auto flex max-w-[1248px] items-center justify-between gap-2 px-4 py-3 font-semibold sm:px-6 lg:py-[18px]">
        <Link href="/" className="flex shrink-0 items-center gap-1.5 font-display text-base tracking-tight sm:gap-2 sm:text-xl" onClick={() => setOpen(false)}>
          <Image src="/icon.png" alt="" width={40} height={40} className="h-8 w-8 sm:h-10 sm:w-10" priority />
          ISO Assistant
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">{navigation}</nav>
        <div className="flex items-center gap-2.5">
          <a href={siteConfig.loginUrl} className="mr-4 hidden py-2 hover:text-brand md:inline-flex">Log in</a>
          {!onDemoPage && <RequestDemoLink location="header" className="btn-secondary btn-small hidden sm:inline-flex" />}
          <div className="max-[374px]:hidden max-sm:[&_a]:px-3 max-sm:[&_a]:text-sm max-sm:[&_svg]:hidden">
            <TrialLink location="header" compact />
          </div>
          <button ref={toggle} className="flex h-10 w-10 items-center justify-center lg:hidden" aria-label="Menu"
            aria-controls="mobile-navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
            <Icon name={open ? "close" : "menu"} className="h-6 w-6" />
          </button>
        </div>
        <nav id="mobile-navigation" aria-label="Mobile" onClick={() => setOpen(false)}
          className={open ? "absolute inset-x-0 top-full grid max-h-[80dvh] gap-2 overflow-auto border-t bg-white p-6 shadow-lg lg:hidden" : "hidden"}>
          {navigation}
          <a href={siteConfig.loginUrl} className="py-2">Log in</a>
          {!onDemoPage && <RequestDemoLink location="mobile_menu" />}
          <TrialLink location="mobile_menu" />
        </nav>
      </div>
    </header>
  );
}
