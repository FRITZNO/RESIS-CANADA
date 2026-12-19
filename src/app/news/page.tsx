import { pageTexts } from "@/lib/page-texts";
import { publicItems, simulationEnabled } from "@/server/editorial";
import { defaults } from "@/lib/editorial";
import { Publications } from "@/components/private/public-items";
import { connection } from "next/server";
import { Subscription } from "@/components/private/subscription";
import Link from "next/link";
import { pageMetadata } from "@/lib/site";
import { Reveal } from "@/components/scroll-effects";

export const metadata = pageMetadata(
  "Actualités",
  "Restez informés des dernières nouvelles, événements et projets du RESIS - Réseau Solidaire Intergénérationnel et Socio-économique.",
  "/news",
);

export default async function NewsPage() {
  await connection();
  const items = await publicItems(["newsHeader", "news"]);
  const current = items.find((x) => x.kind === "newsHeader");
  const header = current ?? defaults.newsHeader;
  const copy = { ...pageTexts.newsHeader, ...current?.blocks };
  return (
    <main id="contenu" className="page-news">
      <section className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-newspaper" aria-hidden="true" /> {header.title}
          </h1>
          <p>{header.body}</p>
        </div>
      </section>
      <Publications items={items.filter((x) => x.kind === "news")} />
      {simulationEnabled() && <Subscription />}

      {/* L’appel à projets réunit le descriptif, la vidéo, le dossier à télécharger et le lien de soumission. */}
      <section className="featured-news">
        <div className="site-container">
          <Reveal as="div" className="featured-card">
            <div className="featured-badge">
              <i className="fas fa-star" aria-hidden="true" /> À la une{" "}
            </div>
            <div className="featured-content">
              <div className="featured-icon">
                <i className="fas fa-rocket" aria-hidden="true" />
              </div>
              <h2>{copy.h2_1}</h2>
              <p>{copy.p_2}</p>
              <div className="featured-grid">
                <div className="featured-item">
                  <i className="fas fa-question-circle" aria-hidden="true" />
                  <h3>{copy.h3_3}</h3>
                  <p>{copy.p_4}</p>
                </div>
                <div className="featured-item">
                  <i className="fas fa-users" aria-hidden="true" />
                  <h3>{copy.h3_5}</h3>
                  <p>{copy.p_6}</p>
                </div>
                <div className="featured-item">
                  <i className="fas fa-file-alt" aria-hidden="true" />
                  <h3>{copy.h3_7}</h3>
                  <p>
                    Téléchargez le dossier complet ci-dessous, complétez les
                    documents et envoyez-les à <strong>admin@resis.ca</strong>{" "}
                    avant la date limite.{" "}
                  </p>
                </div>
                <div className="featured-item">
                  <i className="fas fa-calendar-alt" aria-hidden="true" />
                  <h3>{copy.h3_8}</h3>
                  <p>
                    Lancement : 1 Juin 2026
                    <br />
                    Date limite de soumission : 30 juin 2026
                    <br />
                    Annonce des résultats : Aout 2026 <br /> Lancement de
                    l'accompagnements: septembre 2026
                  </p>
                </div>
              </div>

              <section className="video-presentation-section">
                <div className="site-container">
                  <div className="video-presentation-content">
                    <div className="video-text">
                      <h2>
                        <i className="fas fa-play-circle" aria-hidden="true" />{" "}
                        {copy.h2_9}
                      </h2>
                      <p className="text-justify">{copy.p_10}</p>
                      <p className="text-justify">{copy.p_11}</p>
                    </div>
                    <div className="video-wrapper">
                      <div className="video-container">
                        <video
                          controls
                          playsInline
                          preload="metadata"
                          className="h-auto w-full max-w-full"
                        >
                          <source
                            src="/media/projet-presentation.mp4"
                            type="video/mp4"
                          />{" "}
                          Votre navigateur ne supporte pas la lecture
                          vidéo.{" "}
                        </video>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <div className="documents-download">
                <h3>
                  <i className="fas fa-download" aria-hidden="true" />{" "}
                  {copy.h3_12}
                </h3>
                <div className="download-grid-single">
                  <a
                    href="/documents/Dossier%20complet.zip"
                    className="download-card-single"
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i className="fas fa-file-archive" aria-hidden="true" />
                    <div>
                      <strong>Dossier complet - Appel à projets 2026</strong>
                      <span>
                        ZIP - Contient l'appel à projets, le formulaire et les
                        critères d'admissibilité
                      </span>
                    </div>
                    <i className="fas fa-arrow-right" aria-hidden="true" />
                  </a>
                </div>
                <p className="download-note">
                  <i className="fas fa-info-circle" aria-hidden="true" />{" "}
                  Cliquez sur le fichier pour télécharger l'archive complète. Si
                  le téléchargement ne démarre pas,{" "}
                  <a href="mailto:info@resis.ca">contactez-nous</a>.{" "}
                </p>
              </div>

              <div className="eligibility-criteria">
                <h3>
                  <i className="fas fa-check-circle" aria-hidden="true" />{" "}
                  {copy.h3_13}
                </h3>
                <ul>
                  <li>
                    <i className="fas fa-check" aria-hidden="true" />{" "}
                    {copy.li_14}
                  </li>
                  <li>
                    <i className="fas fa-check" aria-hidden="true" />{" "}
                    {copy.li_15}
                  </li>
                  <li>
                    <i className="fas fa-check" aria-hidden="true" />{" "}
                    {copy.li_16}
                  </li>
                  <li>
                    <i className="fas fa-check" aria-hidden="true" />{" "}
                    {copy.li_17}
                  </li>
                  <li>
                    <i className="fas fa-check" aria-hidden="true" />{" "}
                    {copy.li_18}
                  </li>
                </ul>
              </div>

              <div className="submission-info">
                <h3>
                  <i className="fas fa-paper-plane" aria-hidden="true" />{" "}
                  {copy.h3_19}
                </h3>
                <p>{copy.p_20}</p>
                <div className="submission-email">
                  <i className="fas fa-envelope" aria-hidden="true" />
                  <a href="mailto:projets@resis.ca">admin@resis.ca</a>
                </div>
                <p className="submission-note">
                  Date limite de soumission : <strong>30 juin 2026</strong>
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Les étapes ci-dessous correspondent au calendrier éditorial de l’appel à projets. */}
      <section className="events-section">
        <div className="site-container">
          <div className="section-title dark">
            <h2>
              <i className="fas fa-calendar-week" aria-hidden="true" />{" "}
              {copy.h2_21}
            </h2>
            <p>{copy.p_22}</p>
          </div>
          <div className="events-timeline">
            <Reveal as="div" className="event-item">
              <div className="event-date">
                <span className="day">30</span>
                <span className="month">juin</span>
                <span className="year">2026</span>
              </div>
              <div className="event-content">
                <h3>
                  <i className="fas fa-file-alt" aria-hidden="true" />{" "}
                  {copy.h3_23}
                </h3>
                <p>{copy.p_24}</p>
                <div className="event-details">
                  <span>
                    <i className="fas fa-envelope" aria-hidden="true" />{" "}
                    Soumission : admin@resis.ca
                  </span>
                </div>
              </div>
            </Reveal>

            <Reveal as="div" className="event-item">
              <div className="event-date">
                <span className="day">Juillet</span>
                <span className="month">2026</span>
              </div>
              <div className="event-content">
                <h3>
                  <i className="fas fa-file-alt" aria-hidden="true" />{" "}
                  {copy.h3_25}
                </h3>
                <p>{copy.p_26}</p>
              </div>
            </Reveal>

            <Reveal as="div" className="event-item">
              <div className="event-date">
                <span className="day">Aout</span>
                <span className="month">2026</span>
              </div>
              <div className="event-content">
                <h3>
                  <i className="fas fa-trophy" aria-hidden="true" />{" "}
                  {copy.h3_27}
                </h3>
                <p>{copy.p_28}</p>
              </div>
            </Reveal>

            <Reveal as="div" className="event-item">
              <div className="event-date">
                <span className="day">Sept.</span>
                <span className="month">2026</span>
              </div>
              <div className="event-content">
                <h3>
                  <i className="fas fa-trophy" aria-hidden="true" />{" "}
                  {copy.h3_29}
                </h3>
                <p>{copy.p_30}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="contribute-section">
        <div className="site-container">
          <div className="contribute-content">
            <i className="fas fa-bullhorn" aria-hidden="true" />
            <h2>{copy.h2_31}</h2>
            <p>{copy.p_32}</p>
            <Link href="/contact" className="btn-contribute">
              <i className="fas fa-envelope" aria-hidden="true" /> Nous
              contacter
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
