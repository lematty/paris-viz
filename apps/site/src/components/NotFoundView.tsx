"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import VitrineHeader from "@/components/VitrineHeader";
import { loadLang, saveLang, type Lang } from "@/lib/lang";
import { SITE } from "@/lib/siteStrings";
import { MAPS, thumbSrcSet } from "@/lib/vizCatalog";

/** The 404 page: a short message, then every map as a way back in. */
export default function NotFoundView() {
  // start with the SSR default and adopt the stored choice after hydration
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => setLang(loadLang()), []);
  const site = SITE[lang];

  return (
    <div className="vt">
      <div className="vt-wrap">
        <VitrineHeader
          page="other"
          lang={lang}
          onLangChange={(nextLang) => {
            setLang(nextLang);
            saveLang(nextLang);
          }}
        />
        <main className="vt-nf">
          <p className="vt-meta">404</p>
          <h1 className="vt-ab-title">{site.notFoundTitle}</h1>
          <p className="vt-nf-body">{site.notFoundBody}</p>
          <ul className="vt-nf-grid">
            {MAPS.map((viz) => (
              <li key={viz.key}>
                <Link href={viz.href}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/thumbs/${viz.key}.webp`}
                    srcSet={thumbSrcSet(viz.key)}
                    sizes="(max-width: 760px) 50vw, (max-width: 1100px) 25vw, 220px"
                    alt=""
                    width={800}
                    height={500}
                    loading="lazy"
                  />
                  <span>{viz.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link className="vt-open" href="/">
            {site.notFoundBack}
          </Link>
        </main>
      </div>
    </div>
  );
}
