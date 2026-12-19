import { publicItems } from "@/server/editorial";
import { Publications } from "@/components/private/public-items";
import { connection } from "next/server";
import Link from "next/link";
import { pageMetadata } from "@/lib/site";
import { HeroCarousel } from "@/components/hero-carousel";
import { CountUp, Reveal } from "@/components/scroll-effects";
import { HomeAnnouncement } from "@/components/private/home-announcement";

// L’annonce est publiée au moment de la requête, même si la base est configurée après le build.
export const dynamic = "force-dynamic";

export const metadata = pageMetadata(
  "Accueil",
  "RESIS accompagne les nouveaux arrivants francophones au Québec dans leur intégration sociale, économique et communautaire.",
  "/",
);

export default async function HomePage() {
  await connection();
  const notices = await publicItems(["notice"]);
  return (
    <main id="contenu" className="page-home">
      {/* Le titre et les boutons viennent de la page. HeroCarousel gère les photos et leur navigation. */}
      <HeroCarousel>
        <div className="slide-content-fixed">
          <h1>
            Bienvenue sur le Réseau Solidaire Intergénérationnel et
            Socio-économique (RESIS)
          </h1>
          <p>
            Ensemble, bâtissons une communauté forte et unie, où chaque
            génération et chaque culture contribue à la prospérité
            collective.{" "}
          </p>
          <div className="hero-buttons">
            <Link href="/contact" className="btn btn-primary">
              <i className="fas fa-user-plus" aria-hidden="true" /> Devenir
              membre
            </Link>
            <Link href="/services" className="btn btn-outline">
              <i className="fas fa-info-circle" aria-hidden="true" /> Nos
              services
            </Link>
          </div>
        </div>
      </HeroCarousel>
      <HomeAnnouncement />
      <Publications items={notices} />

      {/* Ces chiffres éditoriaux sont saisis ici. CountUp anime leur affichage à l’écran. */}
      <section className="stats-section">
        <div className="site-container">
          <div className="stats-grid">
            <div className="stat-item">
              <CountUp target={30} className="stat-number" />
              <span className="stat-label">Membres actifs</span>
            </div>
            <div className="stat-item">
              <CountUp target={4} className="stat-number" />
              <span className="stat-label">Régions desservies</span>
            </div>
            <div className="stat-item">
              <CountUp target={12} className="stat-number" />
              <span className="stat-label">Activités réalisées</span>
            </div>
            <div className="stat-item">
              <CountUp target={85} suffix=" %" className="stat-number" />
              <span className="stat-label">Taux de satisfaction</span>
            </div>
          </div>
        </div>
      </section>

      <Reveal as="section" className="about-section">
        <div className="site-container">
          <div className="about-header">
            <h2>
              <i className="fas fa-users" aria-hidden="true" /> Qui sommes-nous
              ?
            </h2>
            <div className="about-divider"></div>
          </div>
          <div className="about-content">
            <div className="about-paragraph">
              <p className="text-justify">
                RESIS est un organisme communautaire fondé par des membres issus
                de la communauté haïtienne vivant au Canada. Notre mission est
                de favoriser l’épanouissement socio-économique et socioculturel
                des membres par le réseautage solidaire, la formation continue,
                l’accompagnement entrepreneurial et la coopération
                internationale.
              </p>
              <p className="text-justify">
                RESIS agit comme un incubateur communautaire de proximité qui
                transforme le potentiel des immigrants francophones en projets,
                entreprises et initiatives porteuses de développement économique
                et social au Québec et à l'international.
              </p>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="mission-section">
        <div className="site-container">
          <div className="mission-content">
            <div className="mission-text">
              <h2>Notre mission</h2>
              <p>
                Favoriser l’épanouissement socioéconomique et socioculturel des
                membres par le réseautage, le mentorat, l’accompagnement
                professionnel, l’accompagnement entrepreneurial, le bien-être et
                la coopération internationale.
              </p>
              <div className="mission-values">
                <span className="value-tag">
                  <i className="fas fa-handshake" aria-hidden="true" />{" "}
                  Confiance
                </span>
                <span className="value-tag">
                  <i className="fas fa-users" aria-hidden="true" /> Démocratie
                </span>
                <span className="value-tag">
                  <i className="fas fa-heart" aria-hidden="true" /> Entraide
                </span>
                <span className="value-tag">
                  <i className="fas fa-chart-line" aria-hidden="true" />{" "}
                  Autonomie
                </span>
              </div>
            </div>
            <div className="mission-image">
              <img
                src="/image/Mission.png"
                alt="Communauté RESIS"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="vision-section">
        <div className="site-container">
          <div className="vision-content">
            <div className="vision-image">
              <img
                src="/image/Vision.png"
                alt="Communauté RESIS - Vision"
                loading="lazy"
                decoding="async"
              />
              <div className="vision-image-caption">
                <i className="fas fa-quote-left" aria-hidden="true" /> Ensemble
                vers un avenir solidaire{" "}
              </div>
            </div>
            <div className="vision-text">
              <h2>
                <i className="fas fa-eye" aria-hidden="true" /> Notre vision
              </h2>
              <p className="vision-main-text">
                Faire émerger une génération d’immigrants francophones qui
                contribue pleinement au développement du Québec par le travail
                qualifié, l’innovation, l’entrepreneuriat, l’investissement et
                le leadership communautaire.
              </p>
              <div className="vision-values">
                <div className="vision-value-item">
                  <i className="fas fa-chart-line" aria-hidden="true" />
                  <span>Réseau structurant</span>
                </div>
                <div className="vision-value-item">
                  <i className="fas fa-handshake" aria-hidden="true" />
                  <span>Accompagnement de qualité</span>
                </div>
                <div className="vision-value-item">
                  <i className="fas fa-users" aria-hidden="true" />
                  <span>Mobilisation communautaire</span>
                </div>
                <div className="vision-value-item">
                  <i className="fas fa-globe-americas" aria-hidden="true" />
                  <span>Rayonnement international</span>
                </div>
              </div>
              <div className="vision-quote">
                <i className="fas fa-quote-left" aria-hidden="true" />
                <p>Un réseau solidaire, un avenir partagé</p>
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      <section className="values-section">
        <div className="site-container">
          <div className="values-content">
            <div className="values-text">
              <h2>
                <i className="fas fa-heart" aria-hidden="true" /> Nos valeurs
              </h2>
              <p>
                Les principes fondamentaux qui guident nos actions au quotidien
                et façonnent notre identité collective.
              </p>
              <div className="values-grid">
                <div className="value-item">
                  <div className="value-icon">
                    <i className="fas fa-handshake" aria-hidden="true" />
                  </div>
                  <div className="value-info">
                    <h3>Confiance</h3>
                    <p>
                      La confiance réciproque est le fondement de toutes nos
                      relations, entre membres comme avec nos partenaires.
                    </p>
                  </div>
                </div>
                <div className="value-item">
                  <div className="value-icon">
                    <i className="fas fa-users" aria-hidden="true" />
                  </div>
                  <div className="value-info">
                    <h3>Démocratie</h3>
                    <p>
                      Un membre = une voix. Chaque voix compte dans nos prises
                      de décision collectives.
                    </p>
                  </div>
                </div>
                <div className="value-item">
                  <div className="value-icon">
                    <i
                      className="fas fa-hand-holding-heart"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="value-info">
                    <h3>Entraide</h3>
                    <p>
                      La solidarité et l'entraide sont au cœur de notre action
                      communautaire.
                    </p>
                  </div>
                </div>
                <div className="value-item">
                  <div className="value-icon">
                    <i className="fas fa-chart-line" aria-hidden="true" />
                  </div>
                  <div className="value-info">
                    <h3>Autonomie</h3>
                    <p>
                      Nous favorisons l'autonomie de nos membres tout en restant
                      indépendants de toute influence sectaire.{" "}
                    </p>
                  </div>
                </div>
                <div className="value-item">
                  <div className="value-icon">
                    <i className="fas fa-gavel" aria-hidden="true" />
                  </div>
                  <div className="value-info">
                    <h3>Discipline &amp; Respect</h3>
                    <p>
                      Le respect mutuel et la discipline guident nos échanges et
                      notre fonctionnement.
                    </p>
                  </div>
                </div>
                <div className="value-item">
                  <div className="value-icon">
                    <i className="fas fa-door-open" aria-hidden="true" />
                  </div>
                  <div className="value-info">
                    <h3>Adhésion volontaire</h3>
                    <p>
                      L'engagement est libre et volontaire, basé sur une
                      adhésion sincère à notre mission.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="values-image">
              <img
                src="/image/accueil_resis.jpg"
                alt="Nos valeurs"
                loading="lazy"
                decoding="async"
              />
              <div className="values-image-caption">
                <i className="fas fa-quote-left" aria-hidden="true" /> Des
                valeurs partagées pour une communauté unie{" "}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Les cartes pointent vers les ancres correspondantes de la page Services. */}
      <section className="key-services">
        <div className="site-container">
          <div className="section-title">
            <div className="intro-paragraph">
              <h2>Nos services clés</h2>
            </div>
          </div>
          <div className="services-grid">
            <Reveal as="div" className="service-card">
              <i className="fas fa-chalkboard-user" aria-hidden="true" />
              <h3>Mentorat et développement de compétences</h3>
              <p>Finance, leadership, fiscalité, compétences numériques</p>
              <Link href="/services#service-formation" className="service-link">
                En savoir plus →
              </Link>
            </Reveal>
            <Reveal as="div" className="service-card">
              <i className="fas fa-rocket" aria-hidden="true" />
              <h3>Incubation de projets</h3>
              <p>Accompagnement de vos projets d'entreprise</p>
              <Link href="/services#service-projet" className="service-link">
                En savoir plus →
              </Link>
            </Reveal>
            <Reveal as="div" className="service-card">
              <i className="fas fa-tree" aria-hidden="true" />
              <h3>Réseautage solidaire, loisir et bien-être</h3>
              <p>Sorties, rencontres et découvertes culturelles</p>
              <Link href="/services#service-tourism" className="service-link">
                En savoir plus →
              </Link>
            </Reveal>
            <Reveal as="div" className="service-card">
              <i className="fas fa-handshake" aria-hidden="true" />
              <h3>coopération internationale</h3>
              <p>Recherche de partenariat et coopération internationale</p>
              <Link
                href="/services#service-cooperation"
                className="service-link"
              >
                En savoir plus →
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="site-container">
          <div className="cta-content">
            <h2>Prêt à rejoindre notre communauté ?</h2>
            <p>
              Devenez membre du RESIS et bénéficiez de tous nos services
              d'accompagnement.
            </p>
            <div className="cta-buttons">
              <Link href="/contact" className="btn btn-primary">
                <i className="fas fa-user-plus" aria-hidden="true" /> Devenir
                membre
              </Link>
              <Link href="/contact" className="btn btn-secondary">
                <i className="fas fa-handshake" aria-hidden="true" /> Proposer
                un partenariat
              </Link>
              <Link href="/contact" className="btn btn-outline">
                <i className="fas fa-heart" aria-hidden="true" /> Devenir
                bénévole
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
