"use client";

import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import LangToggle from "@/components/LangToggle";
import type { Lang } from "@/lib/lang";
import { SITE } from "@/lib/siteStrings";

/** Header of the landing, about and 404 pages: the site name (the page
 * heading on the landing, a link home elsewhere), the about link and the
 * language toggle. */
export default function VitrineHeader({
  page,
  lang,
  onLangChange,
}: {
  page: "home" | "about" | "other";
  lang: Lang;
  onLangChange: (lang: Lang) => void;
}) {
  return (
    <header className="vt-header">
      {page === "home" ? (
        <h1 className="vt-brand">
          <BrandMark size={26} />
          Paris Viz
        </h1>
      ) : (
        <Link className="vt-brand" href="/">
          <BrandMark size={26} />
          Paris Viz
        </Link>
      )}
      <nav className="vt-nav">
        <Link
          href="/about"
          aria-current={page === "about" ? "page" : undefined}
        >
          {SITE[lang].aboutLink}
        </Link>
        <LangToggle lang={lang} onChange={onLangChange} />
      </nav>
    </header>
  );
}
