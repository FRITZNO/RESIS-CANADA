import {publicItems} from "@/server/editorial"
import {defaults} from "@/lib/editorial"
import {Publications} from "@/components/private/public-items"
import {connection} from "next/server"
import {Subscription} from "@/components/private/subscription"
import Link from "next/link";
import { pageMetadata } from "@/lib/site";
import { Reveal } from "@/components/scroll-effects";

export const metadata = pageMetadata(
  "Actualités",
  "Restez informés des dernières nouvelles, événements et projets du RESIS - Réseau Solidaire Intergénérationnel et Socio-économique.",
  "/news",
);

export default async function NewsPage() {
  await connection()
 const items=await publicItems(["newsHeader","news"])
 const header=items.find(x=>x.kind==="newsHeader")??defaults.newsHeader
 return (
    <main id="contenu" className="page-news">
      <section className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-newspaper" aria-hidden="true" /> {header.title}</h1><p>{header.body}</p>
        </div>
      </section>
<Publications items={items.filter(x=>x.kind==="news")}/>
<Subscription/>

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
              <h2>🚀 Lancement de l'appel à projets 2026</h2>
              <p>
                Dans le cadre de notre plan d'action 2026, nous avons le plaisir
                de vous annoncer le lancement de l'édition 2026 de notre appel à
                projets. C'est une occasion unique de transformer vos idées en
                initiatives concrètes, collaboratives et porteuses de sens pour
                notre communauté.
              </p>
              <div className="featured-grid">
                <div className="featured-item">
                  <i className="fas fa-question-circle" aria-hidden="true" />
                  <h3>Pourquoi participer ?</h3>
                  <p>
                    Donner vie à vos idées, contribuer à une communauté
                    solidaire, bénéficier d'un accompagnement personnalisé et
                    accéder à un réseau de partenaires.
                  </p>
                </div>
                <div className="featured-item">
                  <i className="fas fa-users" aria-hidden="true" />
                  <h3>Qui peut soumettre ?</h3>
                  <p>
                    Tout membre actif du RESIS, seul ou en équipe, porteur d'un
                    projet à impact social ou économique pour notre communauté.
                  </p>
                </div>
                <div className="featured-item">
                  <i className="fas fa-file-alt" aria-hidden="true" />
                  <h3>Comment déposer ?</h3>
                  <p>
                    Téléchargez le dossier complet ci-dessous, complétez les
                    documents et envoyez-les à <strong>admin@resis.ca</strong>{" "}
                    avant la date limite.{" "}
                  </p>
                </div>
                <div className="featured-item">
                  <i className="fas fa-calendar-alt" aria-hidden="true" />
                  <h3>Calendrier clé</h3>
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
                        Vidéo de présentation
                      </h2>
                      <p className="text-justify">
                        Chez RESIS, nous croyons que les meilleures solutions
                        naissent de l’intelligence collective et de l’engagement
                        de chacun. Ecoutez cette vidéo de présentation de
                        l'appel à projet proposé à l'intention des membre du
                        réseau.
                      </p>
                      <p className="text-justify">
                        {" "}
                        Que vous ayez une idée innovante, un projet social ou
                        une envie d’entreprendre, cette vidéo vous explique
                        comment nous pouvons vous accompagner dans la
                        réalisation de votre idée de projet.
                      </p>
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
                  Télécharger le dossier complet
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
                  Critères d'admissibilité
                </h3>
                <ul>
                  <li>
                    <i className="fas fa-check" aria-hidden="true" /> Le projet
                    doit être porté par un membre actif du RESIS
                  </li>
                  <li>
                    <i className="fas fa-check" aria-hidden="true" /> Le projet
                    doit avoir un impact social ou économique pour la
                    communauté{" "}
                  </li>
                  <li>
                    <i className="fas fa-check" aria-hidden="true" /> Le projet
                    doit être réalisable dans un délai de 12 mois
                  </li>
                  <li>
                    <i className="fas fa-check" aria-hidden="true" /> Un budget
                    prévisionnel doit être fourni
                  </li>
                  <li>
                    <i className="fas fa-check" aria-hidden="true" /> Le projet
                    doit s'aligner avec la mission et les valeurs du RESIS
                  </li>
                </ul>
              </div>

              <div className="submission-info">
                <h3>
                  <i className="fas fa-paper-plane" aria-hidden="true" /> Moyen
                  de soumission
                </h3>
                <p>Envoyez votre dossier complet à l'adresse suivante :</p>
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
              Événements à venir
            </h2>
            <p>Ne manquez pas les prochains rendez-vous de notre communauté</p>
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
                  <i className="fas fa-file-alt" aria-hidden="true" /> Date
                  limite - Appel à projets
                </h3>
                <p>
                  Dernier délai pour soumettre votre dossier de candidature dans
                  le cadre de l'appel à projets 2026.
                </p>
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
                  <i className="fas fa-file-alt" aria-hidden="true" /> Analyse
                  et sélection des projets
                </h3>
                <p>Période d'analyse et séléctions des projets.</p>
              </div>
            </Reveal>

            <Reveal as="div" className="event-item">
              <div className="event-date">
                <span className="day">Aout</span>
                <span className="month">2026</span>
              </div>
              <div className="event-content">
                <h3>
                  <i className="fas fa-trophy" aria-hidden="true" /> Annonce des
                  résultats
                </h3>
                <p>Publication des projets retenus.</p>
              </div>
            </Reveal>

            <Reveal as="div" className="event-item">
              <div className="event-date">
                <span className="day">Sept.</span>
                <span className="month">2026</span>
              </div>
              <div className="event-content">
                <h3>
                  <i className="fas fa-trophy" aria-hidden="true" /> Déput de
                  l'accompagnement
                </h3>
                <p>Lancement de la phase d'accompagnement.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="contribute-section">
        <div className="site-container">
          <div className="contribute-content">
            <i className="fas fa-bullhorn" aria-hidden="true" />
            <h2>Vous avez une nouvelle à partager ?</h2>
            <p>
              Participez à la vie du réseau en partageant vos actualités,
              événements ou projets avec notre communauté.
            </p>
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
