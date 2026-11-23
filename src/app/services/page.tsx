import Link from "next/link";
import { pageMetadata } from "@/lib/site";
import { Reveal } from "@/components/scroll-effects";

export const metadata = pageMetadata(
  "Nos services",
  "RESIS accompagne les nouveaux arrivants francophones au Québec dans leur intégration sociale, économique et communautaire. Ateliers, formations, réseautage, entraide intergénérationnelle.",
  "/services",
);

// Les identifiants service-* servent d’ancres aux liens des cartes de l’accueil.
export default function ServicesPage() {
  return (
    <main id="contenu" className="page-services">
      <section className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-handshake" aria-hidden="true" /> Nos services
          </h1>
          <p>
            Découvrez l'ensemble des services que nous offrons pour soutenir
            l'intégration socio-économique, l'épanouissement et la solidarité au
            sein de nos communautés.
          </p>
        </div>
      </section>

      <Reveal as="section" id="service-tourism" className="service-section">
        <div className="site-container">
          <div className="service-header">
            <div className="service-icon">
              <i className="fas fa-tree" aria-hidden="true" />
            </div>
            <div className="service-title">
              <h2>Réseautage solidaire, loisir et bien-être</h2>
              <p>
                Créer des liens durables à travers des expériences partagées
              </p>
            </div>
          </div>
          <div className="service-content">
            <div className="service-description">
              <p>
                Nous offrons la possibilité de passer un moment de qualité et
                d'épanouissement social exceptionnel. RESIS met en place des
                stratégies incitatives pour les rencontres et courts séjours en
                dehors du cadre de vie habituel.
              </p>
              <div className="service-details">
                <div className="detail-card">
                  <i className="fas fa-users" aria-hidden="true" />
                  <div>
                    <strong>À qui s'adresse ?</strong>
                    <ul>
                      <li>Tous les membres RESIS et leurs familles,</li>
                      <li>nouveaux arrivants comme membres établis.</li>
                    </ul>
                  </div>
                </div>
                <div className="detail-card">
                  <i className="fas fa-gift" aria-hidden="true" />
                  <div>
                    <strong>Ce que ça permet</strong>
                    <ul>
                      <li>La confiance</li>
                      <li>Les relations</li>
                      <li>Les partenariats</li>
                      <li>Les idées</li>
                    </ul>
                  </div>
                </div>
                <div className="detail-card">
                  <i className="fas fa-calendar-week" aria-hidden="true" />
                  <div>
                    <strong>Comment ça fonctionne?</strong>
                    <ul>
                      <li>
                        <em>Rencontres régionales :</em> mise en relation entre
                        membres
                      </li>
                      <li>
                        <em>Activités sociales :</em> événements festifs et
                        culturels
                      </li>
                      <li>
                        <em>Fréquence :</em> 4 activités saisonnières par an en
                        présentiel
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
              <ul className="service-list">
                <li>
                  <i className="fas fa-hiking" aria-hidden="true" />{" "}
                  <strong>Séjours découverte</strong> – Courts séjours pour
                  découvrir les richesses touristiques du Québec
                </li>
                <li>
                  <i className="fas fa-users" aria-hidden="true" />{" "}
                  <strong>Rencontres régionales</strong> – Échanges et
                  retrouvailles entre membres
                </li>
                <li>
                  <i className="fas fa-calendar-alt" aria-hidden="true" />{" "}
                  <strong>Activités sociales</strong> – Événements festifs et
                  culturels pour renforcer la cohésion sociale
                </li>
              </ul>
              <div className="service-contact">
                <i className="fas fa-envelope" aria-hidden="true" />
                <span>
                  Contact : <a href="mailto:info@resis.ca">info@resis.ca</a>
                </span>
              </div>
            </div>
            <div className="service-image">
              <img
                src="/image/chute_morency.jpg"
                alt="Activité RESIS"
                loading="lazy"
                decoding="async"
              />
              <img
                src="/image/chute_morency2.jpg.jpeg"
                alt="Activité RESIS"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal
        as="section"
        id="service-formation"
        className="service-section alt-bg"
      >
        <div className="site-container">
          <div className="service-header">
            <div className="service-icon">
              <i className="fas fa-chalkboard-user" aria-hidden="true" />
            </div>
            <div className="service-title">
              <h2>Mentorat et développement de compétences</h2>
              <p>
                Ce n'est pas seulement du transfert de connaissances. C'est un
                mécanisme de développement du potentiel entrepreneurial.
              </p>
            </div>
          </div>
          <div className="service-content reverse">
            <div className="service-description">
              <p>
                Pour bâtir une communauté forte qui s'enrichit de génération en
                génération, nous proposons des formations sur des notions
                essentielles, complémentaires aux bagages intellectuels des
                individus. Ces activités constituent également des canaux de
                réseautage considérables.
              </p>
              <div className="service-details">
                <div className="detail-card">
                  <i className="fas fa-user-graduate" aria-hidden="true" />
                  <div>
                    <strong>À qui s'adresse ?</strong>
                    <p>
                      Membres RESIS souhaitant développer leurs compétences
                      entrepreneuriales, leur leadership ou leur connaissance de
                      l'écosystème québécois.
                    </p>
                  </div>
                </div>
                <div className="detail-card">
                  <i className="fas fa-lightbulb" aria-hidden="true" />
                  <div>
                    <strong>Ce que ça permet</strong>
                    <ul>
                      <li>Acquérir des connaissances pratiques adaptées</li>
                      <li>Développer la confiance en ses capacités</li>
                      <li>Démystifier l'écosystème économique québécois</li>
                      <li>Bénéficier de l'expertise de professionnels</li>
                    </ul>
                  </div>
                </div>
                <div className="detail-card">
                  <i className="fas fa-video" aria-hidden="true" />
                  <div>
                    <strong>Comment ça fonctionne ?</strong>
                    <ul>
                      <li>Séances virtuelles d'1h, une fois par mois</li>
                      <li>Intervenants professionnels expérimentés</li>
                      <li>Accès gratuit pour les membres RESIS</li>
                      <li>Échanges interactifs et rediffusion disponible</li>
                    </ul>
                  </div>
                </div>
              </div>
              <div className="training-grid">
                <div className="training-item">
                  <i className="fas fa-coins" aria-hidden="true" />
                  <h4>Finance</h4>
                  <p>Gestion budgétaire, épargne, investissement</p>
                </div>
                <div className="training-item">
                  <i
                    className="fas fa-file-invoice-dollar"
                    aria-hidden="true"
                  />
                  <h4>Fiscalité</h4>
                  <p>Système fiscal canadien et déclarations</p>
                </div>
                <div className="training-item">
                  <i className="fas fa-chart-line" aria-hidden="true" />
                  <h4>Leadership</h4>
                  <p>Potentiel et compétences en gestion</p>
                </div>
                <div className="training-item">
                  <i className="fas fa-microchip" aria-hidden="true" />
                  <h4>Compétences numériques</h4>
                  <p>Outils numériques et IA</p>
                </div>
                <div className="training-item">
                  <i className="fas fa-store" aria-hidden="true" />
                  <h4>Écosystème entrepreneurial</h4>
                  <p>Développement de l'esprit d'entreprise</p>
                </div>
              </div>
              <div className="training-note">
                <i className="fas fa-chalkboard" aria-hidden="true" />
                <span>
                  Nos ateliers sont animés sous forme de webinaire par des
                  experts et volontaires passionnés
                </span>
              </div>
              <div className="service-contact">
                <i className="fas fa-envelope" aria-hidden="true" />
                <span>
                  Inscription : <a href="mailto:info@resis.ca">info@resis.ca</a>
                </span>
              </div>
            </div>
            <div className="service-image">
              <img
                src="/image/webinaire_24_avril.jpg"
                alt="Ateliers de formation"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal as="section" id="service-projet" className="service-section">
        <div className="site-container">
          <div className="service-header">
            <div className="service-icon">
              <i className="fas fa-rocket" aria-hidden="true" />
            </div>
            <div className="service-title">
              <h2>Incubation de projet</h2>
              <p>
                Le cœur distinctif de RESIS – Développer l'esprit d'entreprise
                et créer des opportunités économiques
              </p>
            </div>
          </div>
          <div className="service-content">
            <div className="service-description">
              <p>
                RESIS encourage et soutient l'entrepreneuriat sous toutes ses
                formes, du projet individuel à la création d'entreprises
                collectives. Nous fournissons et recherchons des experts pouvant
                accompagner leurs membres dans la réussite des projets
                (mentorat).
              </p>
              <div className="service-details">
                <div className="detail-card">
                  <i className="fas fa-lightbulb" aria-hidden="true" />
                  <div>
                    <strong>À qui s'adresse ?</strong>
                    <p>
                      Membres RESIS ayant une idée, une envie ou un projet non
                      formalisé, sans expérience entrepreneuriale préalable.
                    </p>
                  </div>
                </div>
                <div className="detail-card">
                  <i className="fas fa-chart-line" aria-hidden="true" />
                  <div>
                    <strong>Ce que ça permet</strong>
                    <ul>
                      <li>Passer de l'idée au projet, puis à l'entreprise</li>
                      <li>Accompagnement adapté à la réalité culturelle</li>
                      <li>
                        Tester son projet dans un environnement sécuritaire
                      </li>
                      <li>
                        Référencement vers des incubateurs classiques sans frais
                      </li>
                    </ul>
                  </div>
                </div>
                <div className="detail-card">
                  <i className="fas fa-cogs" aria-hidden="true" />
                  <div>
                    <strong>Comment ça fonctionne ?</strong>
                    <ul>
                      <li>
                        Appel à propositions d'idées lancé auprès des membres
                      </li>
                      <li>Sélection de 2 idées par cohorte</li>
                      <li>Accompagnement sur 6 à 12 mois</li>
                      <li>Référencement vers un incubateur classique</li>
                      <li>Soutien à la mobilisation des financements</li>
                    </ul>
                  </div>
                </div>
              </div>
              <div className="entrepreneurship-phase">
                <h4>
                  <i className="fas fa-clock" aria-hidden="true" /> Notre vision
                  du changement
                </h4>
                <p>
                  <strong>Situation actuelle :</strong> Immigrant → Recherche
                  d'emploi → Emploi → Stagnation
                </p>
                <p>
                  <strong>Vision RESIS :</strong> Immigrant → Réseautage →
                  Confiance → Idée → Projet → Entreprise → Création de richesse
                  → Impact communautaire
                </p>
              </div>
              <div className="entrepreneurship-phase">
                <h4>
                  <i className="fas fa-chart-line" aria-hidden="true" /> À moyen
                  et long terme
                </h4>
                <p>
                  Notre ambition n'est pas seulement de créer des entrepreneurs.
                  Nous voulons contribuer à l'émergence d'une nouvelle
                  génération de leaders économiques capables de créer de la
                  richesse, des emplois et des solutions innovantes.
                </p>
              </div>
              <div className="support-box">
                <i className="fas fa-hands-helping" aria-hidden="true" />
                <div>
                  <strong>Notre engagement :</strong> Accompagnement
                  personnalisé pour chaque porteur de projet, mise en relation
                  avec des mentors et accès à un réseau de partenaires.{" "}
                </div>
              </div>
              <div className="service-contact">
                <i className="fas fa-envelope" aria-hidden="true" />
                <span>
                  Contact : <a href="mailto:info@resis.ca">info@resis.ca</a>
                </span>
              </div>
            </div>
            <div className="service-image">
              <img
                src="/image/entrepreneuriat-social.png"
                alt="Incubation de projet"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal
        as="section"
        id="service-cooperation"
        className="service-section alt-bg"
      >
        <div className="site-container">
          <div className="service-header">
            <div className="service-icon">
              <i className="fas fa-globe-americas" aria-hidden="true" />
            </div>
            <div className="service-title">
              <h2>Coopération internationale</h2>
              <p>Transformer la diaspora en pont économique et social</p>
            </div>
          </div>
          <div className="service-content reverse">
            <div className="service-description">
              <p>
                La coopération internationale devient la continuité naturelle du
                modèle. Nos actions à succès ici peuvent contribuer à
                l'amélioration des conditions d'existence de nos communautés
                d'origine.
              </p>
              <p>
                Nous transformons la diaspora en pont économique et social entre
                le Québec et les pays partenaires.
              </p>
              <div className="service-details">
                <div className="detail-card">
                  <i className="fas fa-eye" aria-hidden="true" />
                  <div>
                    <strong>Vision</strong>
                    <p>
                      Entrepreneurs et professionnels issus de la diaspora
                      souhaitant maintenir des liens économiques avec leur pays
                      d'origine et développer des projets à impact.
                    </p>
                  </div>
                </div>
                <div className="detail-card">
                  <i className="fas fa-handshake" aria-hidden="true" />
                  <div>
                    <strong>Ce que ça permet</strong>
                    <ul>
                      <li>Maintenir des liens économiques actifs</li>
                      <li>Développer des projets d'impact durable</li>
                      <li>Transformer la diaspora en pont économique</li>
                      <li>
                        Aller au-delà de l'approche humanitaire traditionnelle
                      </li>
                    </ul>
                  </div>
                </div>
                <div className="detail-card">
                  <i className="fas fa-cogs" aria-hidden="true" />
                  <div>
                    <strong>Comment ça fonctionne ?</strong>
                    <ul>
                      <li>
                        Exploration d'entreprises viables dans les pays
                        d'origine
                      </li>
                      <li>
                        Co-construction de projets sans approche assistancielle
                      </li>
                      <li>Critères : soutenabilité financière + durabilité</li>
                      <li>
                        Mise en relation entre membres et entreprises ciblées
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
              <div className="service-contact">
                <i className="fas fa-envelope" aria-hidden="true" />
                <span>
                  Contact : <a href="mailto:info@resis.ca">info@resis.ca</a>
                </span>
              </div>
            </div>
            <div className="service-image">
              <img
                src="/image/Cooperation-internationale.jpg"
                alt="Coopération internationale"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="service-section">
        <div className="site-container">
          <div className="service-header">
            <div className="service-icon">
              <i className="fas fa-network-wired" aria-hidden="true" />
            </div>
            <div className="service-title">
              <h2>Stratégie de partenariat</h2>
              <p>
                Construire un réseau solide pour mieux servir notre communauté
              </p>
            </div>
          </div>
          <div className="service-content">
            <div className="service-description">
              <p>
                Nous développons activement des partenariats stratégiques pour
                offrir toujours plus de valeur à nos membres. RESIS est le
                maillon qui relie les acteurs locaux, les professionnels et les
                institutions autour d'une vision commune.
              </p>

              <div className="partnership-category">
                <div className="category-icon">
                  <i className="fas fa-building" aria-hidden="true" />
                </div>
                <div className="category-content">
                  <h3>Partenariats avec OBNL</h3>
                  <div className="benefits-list">
                    <span>
                      <i className="fas fa-chart-line" aria-hidden="true" />{" "}
                      Mutualisation des ressources
                    </span>
                    <span>
                      <i className="fas fa-handshake" aria-hidden="true" />{" "}
                      Co-construction / projets communs
                    </span>
                    <span>
                      <i className="fas fa-puzzle-piece" aria-hidden="true" />{" "}
                      Complémentarité
                    </span>
                  </div>
                </div>
              </div>

              <div className="partnership-category">
                <div className="category-icon">
                  <i className="fas fa-user-tie" aria-hidden="true" />
                </div>
                <div className="category-content">
                  <h3>Partenariats avec travailleurs autonomes</h3>
                  <div className="benefits-list">
                    <span>
                      <i
                        className="fas fa-chalkboard-user"
                        aria-hidden="true"
                      />{" "}
                      Intervenants pour former, éduquer et accompagner les
                      membres
                    </span>
                    <span>
                      <i className="fas fa-users" aria-hidden="true" /> Accès à
                      une communauté engagée (immigrants francophones, aînés,
                      professionnels)
                    </span>
                  </div>
                </div>
              </div>

              <div className="partnership-category">
                <div className="category-icon">
                  <i className="fas fa-hand-holding-usd" aria-hidden="true" />
                </div>
                <div className="category-content">
                  <h3>Autres partenaires (bailleurs, institutions)</h3>
                  <div className="benefits-list">
                    <span>
                      <i className="fas fa-coins" aria-hidden="true" /> Besoin
                      de financements en espèce ou en nature
                    </span>
                    <span>
                      <i className="fas fa-chart-line" aria-hidden="true" />{" "}
                      Visibilité pour les bailleurs
                    </span>
                  </div>
                </div>
              </div>

              <div className="partnership-grid">
                <div className="partnership-item">
                  <i className="fas fa-handshake" aria-hidden="true" />
                  <h4>Organismes communautaires</h4>
                  <p>
                    Collaboration pour développer des stratégies de travail en
                    partenariat
                  </p>
                </div>
                <div className="partnership-item">
                  <i className="fas fa-university" aria-hidden="true" />
                  <h4>Institutions publiques</h4>
                  <p>Accès aux ressources publiques disponibles</p>
                </div>
                <div className="partnership-item">
                  <i className="fas fa-building" aria-hidden="true" />
                  <h4>Entreprises privées</h4>
                  <p>
                    Ententes pour favoriser l'accès à des services de qualité
                  </p>
                </div>
                <div className="partnership-item">
                  <i className="fas fa-user-tie" aria-hidden="true" />
                  <h4>Travailleurs autonomes</h4>
                  <p>Référencement avec des professionnels de confiance</p>
                </div>
              </div>
              <div className="benefits-box">
                <h4>
                  <i className="fas fa-gift" aria-hidden="true" /> Avantages
                  pour nos membres
                </h4>
                <ul>
                  <li>Accès privilégié à des services de qualité</li>
                  <li>Tarifs préférentiels grâce à nos ententes</li>
                  <li>Mise en relation avec des professionnels de confiance</li>
                  <li>Opportunités d'affaires et de collaboration</li>
                </ul>
              </div>
            </div>
            <div className="service-image">
              <img
                src="/image/reautage-patenariat.jpg"
                alt="Partenariats stratégiques"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </Reveal>

      <section className="cta-services">
        <div className="cta-content">
          <h2>Prêt à rejoindre notre communauté ?</h2>
          <p>
            Devenez membre du RESIS et bénéficiez de tous nos services
            d'accompagnement et de développement.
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
            <Link href="/activities" className="btn-secondary">
              <i className="fas fa-calendar-alt" aria-hidden="true" /> Voir nos
              activités
            </Link>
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
