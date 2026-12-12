"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import VitrineHeader from "@/components/VitrineHeader";
import { ABOUT, INFO, INFO_LABELS } from "@/lib/infoStrings";
import { loadLang, saveLang, type Lang } from "@/lib/lang";
import { cardSubtitle, SITE } from "@/lib/siteStrings";
import { MAPS, thumbSrcSet } from "@/lib/vizCatalog";

const SOURCES = [
  {
    label: "data.iledefrance-mobilites.fr",
    href: "https://data.iledefrance-mobilites.fr",
  },
  {
    label: "IDFM GTFS",
    href: "https://transport.data.gouv.fr/datasets/reseau-urbain-et-interurbain-dile-de-france-mobilites",
  },
  { label: "airparif.fr", href: "https://www.airparif.fr" },
  { label: "IGN BD TOPO", href: "https://geoservices.ign.fr/bdtopo" },
  { label: "opendata.apur.org", href: "https://opendata.apur.org" },
  { label: "Institut Paris Region", href: "https://data.iledefrance.fr" },
  { label: "adresse.data.gouv.fr", href: "https://adresse.data.gouv.fr" },
  { label: "insideairbnb.com", href: "https://insideairbnb.com" },
  {
    label: "RPLS",
    href: "https://www.data.gouv.fr/datasets/donnees-detaillees-au-logement-du-repertoire-des-logements-locatifs-des-bailleurs-sociaux-rpls",
  },
];

/** The site-wide reference page: the overall approach and refresh cadence,
 * then sources and methods for every map, reusing the same content as the
 * per-map info panels. */
export default function AboutData() {
  // start with the SSR default and adopt the stored choice after hydration
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => setLang(loadLang()), []);
  const site = SITE[lang];
  const t = ABOUT[lang];
  const sourcesLabel = INFO_LABELS[lang].sources;

  return (
    <div className="vt">
      <div className="vt-wrap">
        <VitrineHeader
          page="about"
          lang={lang}
          onLangChange={(nextLang) => {
            setLang(nextLang);
            saveLang(nextLang);
          }}
        />

        <main>
          <section className="vt-ab-intro">
            <h1 className="vt-ab-title">{t.title}</h1>
            <div className="vt-ab-lead">
              <p>{site.aboutBody}</p>
              <p>{site.aboutRefresh}</p>
              <p>
                {t.code}{" "}
                <a href="https://github.com/lematty/paris-viz">{t.codeLink}</a>
              </p>
              <p className="vt-ab-links">
                {SOURCES.map((source, i) => (
                  <span key={source.href}>
                    {i > 0 && " · "}
                    <a href={source.href}>{source.label}</a>
                  </span>
                ))}
              </p>
            </div>
          </section>

          <h2 className="vt-ab-section">{t.perMapTitle}</h2>
          <ol className="vt-ab-list">
            {MAPS.map((viz) => {
              const info = INFO[viz.key][lang];
              return (
                <li className="vt-ab-entry" key={viz.key} id={viz.key}>
                  <div className="vt-ab-text">
                    <p className="vt-meta">
                      {site.numberAbbr} {viz.number} · {viz.theme.label}
                    </p>
                    <h3 className="vt-ab-name">
                      <Link href={viz.href}>{viz.label}</Link>
                    </h3>
                    <p className="vt-sub">
                      {cardSubtitle(site.cards[viz.key].title)}
                    </p>
                    {info.body.map((paragraph, i) => (
                      <p className="vt-ab-body" key={i}>
                        {paragraph}
                      </p>
                    ))}
                    <p className="vt-ab-sources">
                      <span className="vt-ab-label">{sourcesLabel}</span>
                      {info.sources.map((source, i) => (
                        <span key={source.href}>
                          {i > 0 && " · "}
                          <a href={source.href}>{source.label}</a>
                        </span>
                      ))}
                    </p>
                    <Link className="vt-open" href={viz.href}>
                      {t.openMap}
                    </Link>
                  </div>
                  <Link
                    className="vt-ab-thumb"
                    href={viz.href}
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/thumbs/${viz.key}.webp`}
                      srcSet={thumbSrcSet(viz.key)}
                      sizes="(max-width: 860px) 100vw, 46vw"
                      alt=""
                      width={800}
                      height={500}
                      loading="lazy"
                    />
                  </Link>
                </li>
              );
            })}
          </ol>
        </main>
      </div>
    </div>
  );
}
