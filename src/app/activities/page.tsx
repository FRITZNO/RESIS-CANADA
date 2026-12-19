import {publicItems} from "@/server/editorial"
import {defaults} from "@/lib/editorial"
import {Publications} from "@/components/private/public-items"
import {connection} from "next/server"
import Link from "next/link";
import { pageMetadata, contactDetails } from "@/lib/site";
import { CountUp, Reveal } from "@/components/scroll-effects";

export const metadata = pageMetadata(
  "Activités",
  "RESIS accompagne les nouveaux arrivants francophones au Québec dans leur intégration sociale, économique et communautaire. Ateliers, formations, réseautage, entraide intergénérationnelle.",
  "/activities",
);

export default async function ActivitiesPage() {
  await connection()
 const items=await publicItems(["activitiesHeader","activities"])
 const header=items.find(x=>x.kind==="activitiesHeader")??defaults.activitiesHeader
 return (
    <main id="contenu" className="page-activities">
      <section className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-calendar-alt" aria-hidden="true" /> {header.title}</h1><p>{header.body}</p>
        </div>
      </section>
<Publications items={items.filter(x=>x.kind==="activities")}/>

      <section className="impact-section">
        <div className="site-container">
          <div className="impact-grid">
            <div className="impact-card">
              <CountUp target={50} className="impact-number" />
              <span className="impact-label">Participants</span>
            </div>
            <div className="impact-card">
              <CountUp target={4} className="impact-number" />
              <span className="impact-label">Régions couvertes</span>
            </div>
            <div className="impact-card">
              <CountUp target={12} className="impact-number" />
              <span className="impact-label">Ateliers organisés</span>
            </div>
            <div className="impact-card">
              <CountUp target={85} className="impact-number" />
              <span className="impact-label">Satisfaction (%)</span>
            </div>
          </div>
        </div>
      </section>

      {/* Les bilans, photos et vidéos sont intégrés au contenu de la page. */}
      <section className="past-activities">
        <div className="site-container">
          <div className="section-title">
            <h2>
              <i className="fas fa-clock" aria-hidden="true" /> Activités
              réalisées
            </h2>
            <p>Découvrez nos moments forts de l'année écoulée</p>
          </div>

          <article className="news-card">
            <div className="news-image">
              <img
                src="/image/reautage-patenariat.jpg"
                alt="Webinaire Assurance et Fiscalité"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="news-content">
              <div className="news-meta">
                <span className="news-date">
                  <i className="fas fa-calendar-alt" aria-hidden="true" /> 29
                  mai 2026
                </span>
                <span className="news-category">
                  <i className="fas fa-laptop-code" aria-hidden="true" />{" "}
                  Webinaire
                </span>
              </div>
              <h2>
                💼 Gérer &amp; Prospérer – Assurance et fiscalité au Québec
              </h2>
              <p>
                Un webinaire animé par <strong>Cassandre Hercule</strong>,
                Conseillère en sécurité financière et partenaire du RESIS.
              </p>
              <div className="webinar-details">
                <div className="webinar-info-block">
                  <i className="fas fa-user-circle" aria-hidden="true" />
                  <div>
                    <strong>Animé par :</strong>
                    <span>
                      Cassandre Hercule, Conseillère en sécurité financière
                    </span>
                  </div>
                </div>
                <div className="webinar-info-block">
                  <i className="fas fa-clock" aria-hidden="true" />
                  <div>
                    <strong>Date &amp; Heure :</strong>
                    <span>Vendredi 29 mai 2026 - 20h00 à 21h00</span>
                  </div>
                </div>
                <div className="webinar-info-block">
                  <i className="fas fa-video" aria-hidden="true" />
                  <div>
                    <strong>Lieu :</strong>
                    <span>En ligne (lien transmis aux inscrits)</span>
                  </div>
                </div>
              </div>
              <p>
                <strong>Objectif :</strong> Aider les participants à mieux
                comprendre les notions liées à l'assurance de personnes, la
                fiscalité au Québec, l'épargne et la planification financière.
              </p>
              <ul>
                <li>
                  <i className="fas fa-check-circle" aria-hidden="true" /> Les
                  bases de l'assurance vie et invalidité
                </li>
                <li>
                  <i className="fas fa-check-circle" aria-hidden="true" /> Les
                  avantages des comptes d'épargne (REER, CELI, CELIAPP, REEE)
                </li>
                <li>
                  <i className="fas fa-check-circle" aria-hidden="true" />{" "}
                  Conseils pour planifier son avenir financier
                </li>
                <li>
                  <i className="fas fa-check-circle" aria-hidden="true" />{" "}
                  Fonctionnement des impôts et crédits au Québec
                </li>
              </ul>
              <div className="webinar-audience">
                <i className="fas fa-users" aria-hidden="true" />
                <span>
                  <strong>Pour qui ?</strong> Parents, futurs parents ou toute
                  personne souhaitant mieux comprendre le système fiscal et les
                  assurances vie au Canada.
                </span>
              </div>
              <div className="activity-stats">
                <span>
                  <i className="fas fa-users" aria-hidden="true" /> 12
                  participants
                </span>
                <span>
                  <i className="fas fa-star" aria-hidden="true" /> Note : 4.8/5
                </span>
                <span>
                  <i className="fas fa-heart" aria-hidden="true" /> Taux
                  satisfaction : 96%
                </span>
              </div>
            </div>
          </article>

          <article className="news-card reverse">
            <div className="news-video">
              <video controls playsInline preload="metadata">
                <source src="/media/pique-nique.mp4" type="video/mp4" /> Votre
                navigateur ne supporte pas la lecture vidéo.{" "}
              </video>
            </div>
            <div className="news-content">
              <div className="news-meta">
                <span className="news-date">
                  <i className="fas fa-calendar-alt" aria-hidden="true" /> 18
                  mai 2026
                </span>
                <span className="news-category">
                  <i className="fas fa-utensils" aria-hidden="true" /> Loisir
                </span>
              </div>
              <h2>🧺 Pique-nique communautaire au Centre-du-Québec</h2>
              <p>
                Une magnifique journée de partage et de convivialité réunissant
                les membres du RESIS et leurs familles au cœur du
                Centre-du-Québec. Au programme : jeux, échanges, bonne humeur et
                découvertes culinaires.
              </p>
              <ul>
                <li>
                  <i className="fas fa-users" aria-hidden="true" /> 12
                  participants
                </li>
                <li>
                  <i className="fas fa-child" aria-hidden="true" /> 3 enfants
                </li>
                <li>
                  <i className="fas fa-handshake" aria-hidden="true" /> 4
                  nouvelles familles accueillies
                </li>
                <li>
                  <i className="fas fa-sun" aria-hidden="true" /> Beau temps
                  toute la journée !
                </li>
              </ul>
              <div className="activity-stats">
                <span>
                  <i className="fas fa-smile" aria-hidden="true" /> Taux
                  satisfaction : 100%
                </span>
                <span>
                  <i className="fas fa-map-marker-alt" aria-hidden="true" />{" "}
                  Parc régional du Centre-du-Québec
                </span>
              </div>
              <div className="testimonial-mini">
                <i className="fas fa-quote-left" aria-hidden="true" />
                <em>
                  "Un bon hérritage, un apprentissage, des choses qu'on ne
                  savaient pas... On est au courant et on veut passer à l'action
                  !"
                </em>
                <strong>- Davalda C.</strong>
              </div>
            </div>
          </article>

          <Reveal as="div" className="activity-card reverse">
            <div className="activity-image">
              <img
                src="/image/cabane-a-sucre-Quebec.jpg"
                alt="Cabane à sucre"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="activity-content">
              <div className="activity-meta">
                <span className="activity-date">
                  <i className="fas fa-calendar-day" aria-hidden="true" /> Mars
                  2025
                </span>
                <span className="activity-location">
                  <i className="fas fa-map-marker-alt" aria-hidden="true" />{" "}
                  Centre-du-Québec
                </span>
              </div>
              <h3>🍁 Cabane à sucre &amp; initiation à l'hiver</h3>
              <p>
                Une journée de découverte des traditions québécoises, réunissant
                membres et familles autour d'un repas traditionnel et
                d'activités hivernales. Entre rires, découvertes et traditions
                québécoises, cette journée restera gravée comme un moment fort
                partagé en équipe.
              </p>
              <div className="activity-stats">
                <span>
                  <i className="fas fa-users" aria-hidden="true" /> 10
                  participants
                </span>
                <span>
                  <i className="fas fa-child" aria-hidden="true" /> 2 enfants
                </span>
                <span>
                  <i className="fas fa-heart" aria-hidden="true" /> Taux
                  satisfaction : 94%
                </span>
              </div>
              <div className="testimonial-mini">
                <i className="fas fa-quote-left" aria-hidden="true" />
                <em>
                  "Une excellente découverte de la culture québécoise. C’était
                  pour moi une très belle expérience !"
                </em>
                <strong>- Jésula F.</strong>
              </div>
            </div>
          </Reveal>

          <Reveal as="div" className="activity-card">
            <div className="activity-image">
              <img
                src="/image/accueil_resis.jpg"
                alt="Visite Chute Montmorency"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="activity-content">
              <div className="activity-meta">
                <span className="activity-date">
                  <i className="fas fa-calendar-day" aria-hidden="true" /> Juin
                  2025
                </span>
                <span className="activity-location">
                  <i className="fas fa-map-marker-alt" aria-hidden="true" />{" "}
                  Québec
                </span>
              </div>
              <h3>🏞️ Visite de la Chute Montmorency</h3>
              <p>
                Une visite conviviale à la célèbre Chute Montmorency, à Québec.
                Cette activité a permis aux membres et à leurs familles de
                découvrir un site emblématique tout en renforçant les liens
                communautaires.
              </p>
              <div className="activity-stats">
                <span>
                  <i className="fas fa-users" aria-hidden="true" /> 25
                  participants
                </span>
                <span>
                  <i className="fas fa-heart" aria-hidden="true" /> Taux
                  satisfaction : 92%
                </span>
                <span>
                  <i className="fas fa-camera" aria-hidden="true" /> 4 régions
                  représentées
                </span>
              </div>
              <div className="testimonial-mini">
                <i className="fas fa-quote-left" aria-hidden="true" />
                <em>
                  "Une journée magnifique qui m'a permis de rencontrer d'autres
                  membres et de découvrir les beautés du Québec."
                </em>
                <strong>- Fritzno L.</strong>
              </div>
            </div>
          </Reveal>

          <Reveal as="div" className="activity-card reverse">
            <div className="activity-image">
              <img
                src="/image/chute_morency.jpg"
                alt="RESIS Café du soir"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="activity-content">
              <div className="activity-meta">
                <span className="activity-date">
                  <i className="fas fa-calendar-day" aria-hidden="true" />{" "}
                  Mensuel
                </span>
                <span className="activity-location">
                  <i className="fas fa-map-marker-alt" aria-hidden="true" />{" "}
                  Victoriaville + En ligne
                </span>
              </div>
              <h3>☕ RESIS Café du soir</h3>
              <p>
                Rencontres mensuelles informelles autour d'un café pour
                échanger, partager et créer des liens.
              </p>
              <div className="activity-stats">
                <span>
                  <i className="fas fa-users" aria-hidden="true" /> 10-20
                  participants par session
                </span>
                <span>
                  <i className="fas fa-comments" aria-hidden="true" /> Divers
                  thèmes abordés
                </span>
                <span>
                  <i className="fas fa-handshake" aria-hidden="true" /> de
                  nouveaux contacts par rencontre
                </span>
              </div>
              <div className="testimonial-mini">
                <i className="fas fa-quote-left" aria-hidden="true" />
                <em>
                  "Un moment que j'attends chaque mois pour rencontrer d'autres
                  membres et partager nos expériences."
                </em>
                <strong>- Tayson D.</strong>
              </div>
            </div>
          </Reveal>

          <Reveal as="div" className="activity-card">
            <div className="activity-image">
              <img
                src="/image/zoo_granby.jpg"
                alt="Zoo de Granby"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="activity-content">
              <div className="activity-meta">
                <span className="activity-date">
                  <i className="fas fa-calendar-day" aria-hidden="true" /> 10
                  août 2025
                </span>
                <span className="activity-location">
                  <i className="fas fa-map-marker-alt" aria-hidden="true" />{" "}
                  Granby
                </span>
              </div>
              <h3>🦓 Visite du Zoo de Granby</h3>
              <p>
                Une journée familiale mémorable pour découvrir la faune et
                renforcer la cohésion intergénérationnelle.
              </p>
              <div className="activity-stats">
                <span>
                  <i className="fas fa-users" aria-hidden="true" /> 20
                  participants
                </span>
                <span>
                  <i className="fas fa-child" aria-hidden="true" /> 1 enfants
                </span>
                <span>
                  <i className="fas fa-smile" aria-hidden="true" /> Taux
                  satisfaction : 96%
                </span>
              </div>
              <div className="testimonial-mini">
                <i className="fas fa-quote-left" aria-hidden="true" />
                <em>
                  "Ma fille a adoré ce moment ! Une belle sortie en équipe qui
                  nous a permis de rencontrer d'autres membres du réseau."
                </em>
                <strong>- Jean-Jacues M.</strong>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Le programme est édité à la main. Les dates affichées proviennent du JSX. */}
      <section className="upcoming-activities">
        <div className="site-container">
          <div className="section-title dark">
            <h2>
              <i className="fas fa-calendar-week" aria-hidden="true" />{" "}
              Calendrier des activités à venir
            </h2>
            <p>
              Découvrez nos prochains événements (inscription par email ou
              téléphone)
            </p>
          </div>
          <div className="calendar-grid">
            <Reveal as="div" className="calendar-month">
              <h3>
                <i className="fas fa-sun" aria-hidden="true" /> Été 2026
              </h3>
              <div className="calendar-item">
                <div className="calendar-date">
                  <span className="day">12-14</span>
                  <span className="month">Juin</span>
                </div>
                <div className="calendar-info">
                  <h4>Fin de semaine en groupe</h4>
                  <p>Séjour de cohésion en camping / Airbnb</p>
                  <div className="calendar-details">
                    <span>
                      <i className="fas fa-map-marker-alt" aria-hidden="true" />{" "}
                      Région à déterminer
                    </span>
                    <span>
                      <i className="fas fa-clock" aria-hidden="true" /> 2 jours
                    </span>
                  </div>
                  <div className="contact-info">
                    📞 Pour vous inscrire :{" "}
                    <a href={"mailto:" + contactDetails.email}>
                      {contactDetails.email}
                    </a>{" "}
                    ou{" "}
                    <a href={contactDetails.phoneUrl}>{contactDetails.phone}</a>
                  </div>
                </div>
              </div>
            </Reveal>
            <Reveal as="div" className="calendar-month">
              <h3>
                <i className="fas fa-leaf" aria-hidden="true" /> Automne 2026
              </h3>
              <div className="calendar-item">
                <div className="calendar-date">
                  <span className="day">20</span>
                  <span className="month">Oct</span>
                </div>
                <div className="calendar-info">
                  <h4>Souper communautaire</h4>
                  <p>Repas partagé et échanges conviviaux</p>
                  <div className="calendar-details">
                    <span>
                      <i className="fas fa-map-marker-alt" aria-hidden="true" />{" "}
                      Toutes les régions
                    </span>
                    <span>
                      <i className="fas fa-clock" aria-hidden="true" /> 18h-21h
                    </span>
                  </div>
                  <div className="contact-info">
                    📞 Pour vous inscrire :{" "}
                    <a href={"mailto:" + contactDetails.email}>
                      {contactDetails.email}
                    </a>{" "}
                    ou{" "}
                    <a href={contactDetails.phoneUrl}>{contactDetails.phone}</a>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="webinars-section">
            <h3>
              <i className="fas fa-laptop-code" aria-hidden="true" /> Webinaires
              thématiques 2026
            </h3>
            <div className="webinar-grid">
              <div className="webinar-item">
                <div className="webinar-date">26 Mars</div>
                <div className="webinar-info">
                  <h4>Éducation financière</h4>
                  <p>Budget, épargne, investissement</p>
                </div>
              </div>
              <div className="webinar-item">
                <div className="webinar-date">23 Avril</div>
                <div className="webinar-info">
                  <h4>Leadership et développement personnel</h4>
                  <p>Développer son potentiel</p>
                </div>
              </div>
              <div className="webinar-item">
                <div className="webinar-date">21 Mai</div>
                <div className="webinar-info">
                  <h4>Interculturalité</h4>
                  <p>Mieux vivre ensemble</p>
                </div>
              </div>
              <div className="webinar-item">
                <div className="webinar-date">18 Juin</div>
                <div className="webinar-info">
                  <h4>IA et compétences numériques</h4>
                  <p>Les outils du futur</p>
                </div>
              </div>
            </div>
            <div className="webinar-contact">
              <i className="fas fa-envelope" aria-hidden="true" /> Webinaires
              gratuits - Lien de connexion envoyé avant chaque session{" "}
            </div>
          </div>
        </div>
      </section>

      <section className="programs-section">
        <div className="site-container">
          <div className="section-title">
            <h2>
              <i className="fas fa-chart-line" aria-hidden="true" /> Programmes
              structurants 2026
            </h2>
            <p>
              Des initiatives pour soutenir l'entrepreneuriat et l'innovation
              sociale
            </p>
          </div>
          <div className="programs-grid">
            <Reveal as="div" className="program-card">
              <div className="program-icon">
                <i className="fas fa-rocket" aria-hidden="true" />
              </div>
              <h3>Incubateur entrepreneurial</h3>
              <p>
                Accompagnement des porteurs de projets pour créer des
                entreprises solidaires et viables.
              </p>
              <div className="program-timeline">
                <span className="timeline-badge">Lancement : Juin 2026</span>
              </div>
              <div className="program-expectations">
                <strong>Résultats attendus :</strong>
                <ul>
                  <li>1 projets accompagnés</li>
                  <li>1 entreprises créées</li>
                  <li>10 emplois générés</li>
                </ul>
              </div>
            </Reveal>
            <Reveal as="div" className="program-card">
              <div className="program-icon">
                <i className="fas fa-globe-americas" aria-hidden="true" />
              </div>
              <h3>Coopération internationale</h3>
              <p>
                Partenariat avec une organisation locale en Haïti pour des
                actions à fort impact.
              </p>
              <div className="program-timeline">
                <span className="timeline-badge">Appel : Septembre 2026</span>
              </div>
              <div className="program-expectations">
                <strong>Résultats attendus :</strong>
                <ul>
                  <li>1 partenariat signé</li>
                  <li>1 mission d'échange</li>
                  <li>2 projets communs</li>
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="cta-activities">
        <div className="cta-content">
          <h2>Participez à nos activités !</h2>
          <p>
            Rejoignez notre communauté et profitez de nos programmes
            d'accompagnement et de nos moments de partage.
          </p>
          <div className="cta-buttons">
            <a
              href="https://ee-eu.kobotoolbox.org/x/BrvjTjk1"
              target="_blank"
              className="btn-primary"
              rel="noopener noreferrer"
            >
              <i className="fas fa-user-plus" aria-hidden="true" /> Devenir
              membre
            </a>
            <Link href="/contact" className="btn-outline">
              <i className="fas fa-envelope" aria-hidden="true" /> Nous
              contacter
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
