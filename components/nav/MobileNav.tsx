"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const MOBILE_LINKS = [
  { label: "Stories", href: "/#projects" },
  { label: "About", href: "/#about" },
  { label: "Experience", href: "/experience" },
  { label: "Writing", href: "/blog" },
  { label: "Technologies", href: "/#skills" },
  { label: "Contact", href: "/#contact" },
];

export default function MobileNav() {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="sm:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="mobile-nav-menu"
        aria-label="Toggle navigation"
        className="grid size-8 cursor-pointer place-items-center border border-foreground/20 bg-card/80 text-gray-300 transition-colors hover:border-primary/50 hover:text-primary"
      >
        {open ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />}
      </button>

      {open && (
        <div
          id="mobile-nav-menu"
          className="fixed inset-x-0 top-16 z-40 border-b border-foreground/15 bg-background/95 backdrop-blur-md"
        >
          <ul className="section-shell flex flex-col divide-y divide-foreground/10 py-2">
            {MOBILE_LINKS.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block py-3 text-sm text-gray-300 transition-colors hover:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
