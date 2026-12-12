"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import VitrineHeader from "@/components/VitrineHeader";
import { ABOUT, INFO_LABELS } from "@/lib/infoStrings";
import { loadLang, saveLang, type Lang } from "@/lib/lang";
import { cardSubtitle, SITE } from "@/lib/siteStrings";
import { MAPS, THEMES, thumbSrcSet, type VizKey } from "@/lib/vizCatalog";

const PUBLISHERS =
  "Île-de-France Mobilités, Airparif, IGN, Apur, Institut Paris Region, Inside Airbnb, SDES (RPLS), Base Adresse Nationale";

/** The landing page: an index of map names beside a large preview of the
 * one under the pointer or keyboard focus. Below 760px the preview gives
 * way to a thumbnail under each name. */
export default function Vitrine() {
  // start with the SSR default and adopt the stored choice after hydration
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => setLang(loadLang()), []);
  const [selected, setSelected] = useState<VizKey>(MAPS[0].key);

  const site = SITE[lang];
  const current = MAPS.find((viz) => viz.key === selected) ?? MAPS[0];
  const card = site.cards[current.key];

  return (
    <div className="vt">
      <div className="vt-wrap">
        <VitrineHeader
          page="home"
          lang={lang}
          onLangChange={(nextLang) => {
            setLang(nextLang);
            saveLang(nextLang);
          }}
        />

        <main className="vt-main">
          <div className="vt-index">
            <div>
              <p className="vt-tagline">{site.tagline}</p>
              <p className="vt-count">
                {MAPS.length} {site.countMaps} · {THEMES.length}{" "}
                {site.countThemes}
              </p>
            </div>
            {THEMES.map((theme) => (
              <section
                className="vt-theme"
                key={theme.key}
                aria-labelledby={`vt-theme-${theme.key}`}
              >
                <h2 className="vt-theme-title" id={`vt-theme-${theme.key}`}>
                  {theme.label} · {site.themeNotes[theme.key]}
                </h2>
                <ol className="vt-list">
                  {MAPS.filter((viz) => viz.theme.key === theme.key).map(
                    (viz) => (
                      <li key={viz.key}>
                        <Link
                          className="vt-item"
                          href={viz.href}
                          data-selected={viz.key === selected ? "" : undefined}
                          onMouseEnter={() => setSelected(viz.key)}
                          onFocus={() => setSelected(viz.key)}
                        >
                          <span className="vt-num">{viz.number}</span>
                          <span className="vt-name">{viz.label}</span>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            className="vt-item-thumb"
                            src={`/thumbs/${viz.key}.webp`}
                            srcSet={thumbSrcSet(viz.key)}
                            sizes="100vw"
                            alt=""
                            width={800}
                            height={500}
                            loading="lazy"
                          />
                          <span className="vt-item-sub">
                            {cardSubtitle(site.cards[viz.key].title)}
                          </span>
                        </Link>
                      </li>
                    ),
                  )}
                </ol>
              </section>
            ))}
          </div>

          <aside className="vt-preview" aria-label={site.previewLabel}>
            <Link
              className="vt-preview-media"
              href={current.href}
              tabIndex={-1}
              aria-hidden="true"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/thumbs/${current.key}.webp`}
                srcSet={thumbSrcSet(current.key)}
                sizes="(max-width: 1100px) 55vw, 780px"
                alt=""
                width={800}
                height={500}
                fetchPriority="high"
              />
            </Link>
            <div className="vt-caption">
              <div className="vt-caption-head">
                <p className="vt-meta">
                  {site.numberAbbr} {current.number} · {current.theme.label}
                </p>
                <p className="vt-title">{current.label}</p>
                <p className="vt-sub">{cardSubtitle(card.title)}</p>
              </div>
              <Link className="vt-open" href={current.href}>
                {ABOUT[lang].openMap}
              </Link>
            </div>
            <p className="vt-desc">{card.desc}</p>
          </aside>
        </main>

        <nav className="vt-sheet" aria-label={site.allMaps}>
          <p className="vt-sheet-label">{site.allMaps}</p>
          <ul className="vt-sheet-grid">
            {MAPS.map((viz) => (
              <li key={viz.key}>
                <Link
                  href={viz.href}
                  aria-label={viz.label}
                  data-selected={viz.key === selected ? "" : undefined}
                  onMouseEnter={() => setSelected(viz.key)}
                  onFocus={() => setSelected(viz.key)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/thumbs/${viz.key}.webp`}
                    srcSet={thumbSrcSet(viz.key)}
                    sizes="(max-width: 1100px) 25vw, 220px"
                    alt=""
                    width={800}
                    height={500}
                    loading="lazy"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section className="vt-about">
          <p className="vt-about-text">{site.aboutTeaser}</p>
          <div className="vt-about-links">
            <Link href="/about">{site.aboutMore}</Link>
            <a href="https://github.com/lematty/paris-viz">{site.sourceCode}</a>
          </div>
        </section>
        <footer className="vt-footer">
          {INFO_LABELS[lang].sources}
          {lang === "fr" ? " : " : ": "}
          {PUBLISHERS}.
        </footer>
      </div>
    </div>
  );
}
