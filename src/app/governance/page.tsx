import { publicItems } from "@/server/editorial";
import { connection } from "next/server";
import Link from "next/link";
import { pageMetadata } from "@/lib/site";
import { DocumentButton } from "@/components/document-button";
import { Reveal } from "@/components/scroll-effects";

export const metadata = pageMetadata(
  "Gouvernance",
  "RESIS accompagne les nouveaux arrivants francophones au Québec dans leur intégration sociale, économique et communautaire. Ateliers, formations, réseautage, entraide intergénérationnelle.",
  "/governance",
);

export default async function GovernancePage() {
  await connection();
  const documents = await publicItems(["pdf"]);
  return (
    <main id="contenu" className="page-governance">
      <section className="page-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-landmark" aria-hidden="true" /> Gouvernance et
            transparence
          </h1>
          <p>
            Découvrez notre structure organisationnelle, nos instances et nos
            engagements pour une gouvernance transparente et responsable.
          </p>
        </div>
      </section>

      <section className="mvv-section">
        <div className="site-container">
          <div className="section-title">
            <h2>
              <i className="fas fa-star-of-life" aria-hidden="true" /> Mission,
              Vision, Valeurs
            </h2>
            <p>Les principes fondamentaux qui guident notre action</p>
          </div>
          <div className="mvv-grid">
            <Reveal as="div" className="mvv-card">
              <div className="mvv-icon">
                <i className="fas fa-bullseye" aria-hidden="true" />
              </div>
              <h3>Notre Mission</h3>
              <p>
                Bâtir une communauté solidaire favorisant l'épanouissement
                socio-économique et socioculturel de ses membres à travers le
                réseautage, l'accompagnement entrepreneurial, les activités de
                bien-être et la coopération internationale.
              </p>
            </Reveal>
            <Reveal as="div" className="mvv-card">
              <div className="mvv-icon">
                <i className="fas fa-eye" aria-hidden="true" />
              </div>
              <h3>Notre Vision</h3>
              <p>
                Faire de RESIS un réseau structurant, reconnu pour la qualité de
                son accompagnement entrepreneurial, sa capacité de mobilisation
                communautaire et son impact social, tant au Québec qu'à
                l'international.
              </p>
            </Reveal>
            <Reveal as="div" className="mvv-card">
              <div className="mvv-icon">
                <i className="fas fa-heart" aria-hidden="true" />
              </div>
              <h3>Nos Valeurs</h3>
              <ul>
                <li>
                  <i className="fas fa-handshake" aria-hidden="true" />{" "}
                  Confiance réciproque
                </li>
                <li>
                  <i className="fas fa-users" aria-hidden="true" /> Pouvoir
                  démocratique (1 membre = 1 voix)
                </li>
                <li>
                  <i className="fas fa-hand-holding-heart" aria-hidden="true" />{" "}
                  Adhésion volontaire
                </li>
                <li>
                  <i className="fas fa-chart-line" aria-hidden="true" />{" "}
                  Autonomie et indépendance
                </li>
                <li>
                  <i className="fas fa-gavel" aria-hidden="true" /> Discipline
                  et respect mutuel
                </li>
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="org-chart-section">
        <div className="site-container">
          <div className="section-title">
            <h2>
              <i className="fas fa-sitemap" aria-hidden="true" /> Structure
              organisationnelle
            </h2>
            <p>L'organigramme complet du RESIS</p>
          </div>
          <div className="org-chart">
            <div className="org-level level-1">
              <Reveal as="div" className="org-card supreme">
                <div className="org-icon">
                  <i className="fas fa-users" aria-hidden="true" />
                </div>
                <h3>Assemblée générale des membres (AG)</h3>
                <p>
                  Instance suprême, orientations, élection des administrateurs,
                  reddition de compte
                </p>
              </Reveal>
              <div className="org-arrow-down">
                <i className="fas fa-arrow-down" aria-hidden="true" />
              </div>
            </div>

            <div className="org-level level-2">
              <Reveal as="div" className="org-card board">
                <div className="org-icon">
                  <i className="fas fa-building" aria-hidden="true" />
                </div>
                <h3>Conseil d'administration (CA)</h3>
                <p>
                  Gouvernance, Supervision et suivi stratégique, contrôle et
                  reddition de compte
                </p>
              </Reveal>
              <div className="org-members">
                <div className="member-tag president">
                  <i className="fas fa-user-tie" aria-hidden="true" /> Mike
                  Jessyka Brutus (Présidente)
                </div>
                <div className="member-tag">
                  <i className="fas fa-user" aria-hidden="true" /> Fritzno Louis
                  (Secrétaire)
                </div>
                <div className="member-tag">
                  <i className="fas fa-user" aria-hidden="true" /> Antonella
                  Faradiane Dorléus (membre)
                </div>
                <div className="member-tag">
                  <i className="fas fa-user" aria-hidden="true" /> Jesula
                  Félismé (membre)
                </div>
                <div className="member-tag">
                  <i className="fas fa-user" aria-hidden="true" /> Tyson
                  Duverger (Resp marketing et visibilité)
                </div>
                <div className="member-tag">
                  <i className="fas fa-user" aria-hidden="true" /> Joras Michel
                  (membre)
                </div>
              </div>
              <div className="org-arrow-down">
                <i className="fas fa-arrow-down" aria-hidden="true" />
              </div>
            </div>

            <div className="org-level level-3">
              <Reveal as="div" className="org-card director">
                <div className="org-icon">
                  <i className="fas fa-user-tie" aria-hidden="true" />
                </div>
                <h3>Directeur général (DG)</h3>
                <p>
                  Coordination globale, mise en œuvre de la feuille de route,
                  gestion opérationnelle et représentation externe
                </p>
              </Reveal>
              <div className="org-members-single">
                <div className="member-tag director-name">
                  <i className="fas fa-star" aria-hidden="true" /> Adeler Saint
                  Laurent (Directeur général){" "}
                </div>
              </div>
              <div className="org-arrow-down">
                <i className="fas fa-arrow-down" aria-hidden="true" />
              </div>
            </div>

            <div className="org-level level-4">
              <Reveal as="div" className="org-card regional">
                <div className="org-icon">
                  <i className="fas fa-map-marker-alt" aria-hidden="true" />
                </div>
                <h3>Instances régionales</h3>
                <p>Animation de proximité et coordination locale</p>
              </Reveal>
              <div className="org-regions">
                <Reveal as="div" className="region-card">
                  <i className="fas fa-city" aria-hidden="true" />
                  <h4>Montréal</h4>
                  <p>
                    Responsable : <strong>Antonella/Jessyka</strong>
                  </p>
                </Reveal>
                <Reveal as="div" className="region-card">
                  <i className="fas fa-tree" aria-hidden="true" />
                  <h4>Estrie</h4>
                  <p>
                    Responsable : <strong>Joras Michel</strong>
                  </p>
                </Reveal>
                <Reveal as="div" className="region-card">
                  <i className="fas fa-chart-line" aria-hidden="true" />
                  <h4>Centre-du-Québec</h4>
                  <p>
                    Responsable : <strong>Elisma Balthazar</strong>
                  </p>
                </Reveal>
                <Reveal as="div" className="region-card">
                  <i className="fas fa-landmark" aria-hidden="true" />
                  <h4>Capitale-Nationale</h4>
                  <p>
                    Responsable : <strong>Jésula Félismé</strong>
                  </p>
                </Reveal>
              </div>
              <div className="org-arrow-down">
                <i className="fas fa-arrow-down" aria-hidden="true" />
              </div>
            </div>

            <div className="org-level level-5">
              <div className="org-committees">
                <Reveal as="div" className="committee-card">
                  <div className="committee-icon">
                    <i className="fas fa-chart-line" aria-hidden="true" />
                  </div>
                  <h4>
                    Direction Programmes, projets et solidarité internationale
                  </h4>
                  <p>
                    Incubation des projets entrepreneuriaux, suivi de projets,
                    suivi actions de coopération et solidarité internationale
                  </p>
                  <div className="committee-members">
                    <span>
                      <i className="fas fa-user" aria-hidden="true" /> Stéphane
                      Fagola Louis
                    </span>
                  </div>
                  <span className="badge">1 représentant</span>
                </Reveal>
                <Reveal as="div" className="committee-card">
                  <div className="committee-icon">
                    <i className="fas fa-tree" aria-hidden="true" />
                  </div>
                  <h4>
                    Direction dév. Organisationnel, loisirs et vie associative
                  </h4>
                  <p>
                    Organisation des activités saisonnières - Bien-être,
                    cohésion sociale et réseautage, mobilisation des membres
                    régionaux
                  </p>
                  <div className="committee-members">
                    <span>
                      <i className="fas fa-user" aria-hidden="true" /> Jésula
                      Félismé
                    </span>
                  </div>
                  <span className="badge">1 représentants</span>
                </Reveal>
                <Reveal as="div" className="committee-card">
                  <div className="committee-icon">
                    <i className="fas fa-bullhorn" aria-hidden="true" />
                  </div>
                  <h4>Direction communication &amp; visibilité</h4>
                  <p>
                    Promotion des activités et projets dans les régions,
                    contribution à la visibilité réseau (Facebook, site web,
                    etc.)
                  </p>
                  <div className="committee-members">
                    <span>
                      <i className="fas fa-user" aria-hidden="true" /> Tyson
                      Duverger
                    </span>
                    <span>
                      <i className="fas fa-user" aria-hidden="true" /> Fritzno
                      Louis
                    </span>
                  </div>
                  <span className="badge">2 représentants</span>
                </Reveal>
                <Reveal as="div" className="committee-card">
                  <div className="committee-icon">
                    <i className="fas fa-coins" aria-hidden="true" />
                  </div>
                  <h4>Direction financement &amp; audits internes</h4>
                  <p>
                    Appuyer la direction dans le montage des dossiers de
                    demandes de financement, suivi des financements et relation
                    avec les bailleurs
                  </p>
                  <div className="committee-members">
                    <span>
                      <i className="fas fa-user" aria-hidden="true" /> Josette
                      Jacques
                    </span>
                  </div>
                  <span className="badge">1 représentant</span>
                </Reveal>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Les textes consultables sont passés à DocumentButton, qui ouvre la fenêtre de lecture. */}
      <section className="documents-section" id="documents">
        <div className="site-container">
          <div className="section-title">
            <h2>
              <i className="fas fa-file-alt" aria-hidden="true" /> Documents
              publics et transparence
            </h2>
            <p>Retrouvez ici tous les documents officiels de l'organisme</p>
          </div>
          <div className="documents-grid">
            {documents.map((doc) => (
              <article className="document-card" key={doc.id}>
                <i className="fas fa-file-pdf" aria-hidden="true" />
                <h3>{doc.title}</h3>
                <p>
                  {doc.category} · {doc.day} · {doc.version}
                </p>
                <a href={"/api/document/" + doc.id} download>
                  Télécharger le PDF
                </a>
              </article>
            ))}
            <Reveal as="div" className="document-card">
              <i className="fas fa-balance-scale" aria-hidden="true" />
              <h3>Statuts de l'organisme</h3>
              <p>
                Les statuts constitutifs du RESIS définissant son fonctionnement
                et ses règles de gouvernance.
              </p>
              <DocumentButton title="📜 Statuts du RESIS">
                <p>
                  <strong>Dénomination :</strong> RESIS - Réseau Solidaire,
                  Intergénérationnel et Socio-économique
                </p>
                <p>
                  <strong>Date de constitution :</strong> 2025
                </p>
                <p>
                  <strong>Siège social :</strong> 233 Rue Notre-Dame Est,
                  Victoriaville, QC G6P 4B2
                </p>
                <p>
                  <strong>Objet social :</strong> Faciliter l'intégration
                  socio-culturelle des immigrants par le réseautage et la
                  formation.
                </p>
                <p>
                  <strong>Assemblée générale :</strong> Instance suprême, se
                  réunit 1 fois par an
                </p>
                <p>
                  <strong>Conseil d'administration :</strong> 5 membres élus
                  pour 1-3 ans
                </p>
              </DocumentButton>
            </Reveal>
            <Reveal as="div" className="document-card">
              <i className="fas fa-chart-line" aria-hidden="true" />
              <h3>Rapport d'activités 2025</h3>
              <p>
                Bilan des activités réalisées et des résultats obtenus au cours
                de l'année 2025.
              </p>
              <DocumentButton title="📊 Rapport d&#x27;activités 2025-2026">
                <ul className="list-disc pl-5">
                  <li>🏞️ Visite Chute Montmorency - 10 participants</li>
                  <li>
                    ☕ RESIS Café du soir - Rencontres mensuelles: 15
                    participants en moyenne
                  </li>
                  <li>🦓 Zoo de Granby - 20 participants</li>
                  <li>🍁 Cabane à sucre - 15 participants</li>
                  <li>💻 Webinaire Bénévolat - 14 participants</li>
                </ul>
                <p>
                  <strong>Indicateurs :</strong> 150 membres actifs - 4 régions
                  couvertes - 85% satisfaction
                </p>
              </DocumentButton>
            </Reveal>
            <Reveal as="div" className="document-card">
              <i className="fas fa-file-invoice-dollar" aria-hidden="true" />
              <h3>Rapport financier 2025</h3>
              <p>
                Comptes annuels et états financiers certifiés de l'organisme.
              </p>
              <DocumentButton title="Rapport financier 2025">
                <p>
                  Document temporairement indisponible.{" "}
                  <Link href="/contact">Veuillez nous contacter</Link>.
                </p>
              </DocumentButton>
            </Reveal>
            <Reveal as="div" className="document-card">
              <i className="fas fa-handshake" aria-hidden="true" />
              <h3>Règlement intérieur</h3>
              <p>
                Règles de fonctionnement interne et procédures de l'organisme.
              </p>
              <DocumentButton title="📋 Règlement intérieur">
                <p>
                  <strong>Adhésion :</strong> Peut devenir membre toute personne
                  partageant les objectifs de l'association.
                </p>
                <p>
                  <strong>Cotisation annuelle :</strong> 120$
                </p>
                <p>
                  <strong>Droits :</strong> Participation aux activités, droit
                  de vote à l'AG
                </p>
                <p>
                  <strong>Devoirs :</strong> Respect des statuts, règlement de
                  la cotisation
                </p>
              </DocumentButton>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="contributions-section">
        <div className="site-container">
          <div className="section-title">
            <h2>
              <i className="fas fa-coins" aria-hidden="true" /> Cotisations et
              contributions
            </h2>
            <p>Une organisation financée par ses membres et partenaires</p>
          </div>
          <div className="contributions-content">
            <Reveal as="div" className="contributions-card">
              <h3>
                <i className="fas fa-user-plus" aria-hidden="true" /> Cotisation
                annuelle des membres
              </h3>
              <p>
                La cotisation annuelle est fixée à <strong>120$</strong> par
                membre. Elle donne droit à :
              </p>
              <ul>
                <li>
                  <i className="fas fa-check-circle" aria-hidden="true" />{" "}
                  Participation à toutes nos activités
                </li>
                <li>
                  <i className="fas fa-check-circle" aria-hidden="true" /> Accès
                  aux ateliers de formation (webinaires gratuits)
                </li>
                <li>
                  <i className="fas fa-check-circle" aria-hidden="true" /> Droit
                  de vote à l'Assemblée générale
                </li>
                <li>
                  <i className="fas fa-check-circle" aria-hidden="true" /> Accès
                  privilégié à nos partenaires
                </li>
              </ul>
            </Reveal>
            <Reveal as="div" className="contributions-card">
              <h3>
                <i className="fas fa-hand-holding-heart" aria-hidden="true" />{" "}
                Contributions volontaires
              </h3>
              <p>
                Pour ceux qui souhaitent soutenir nos actions au-delà de la
                cotisation :
              </p>
              <ul>
                <li>
                  <i className="fas fa-check-circle" aria-hidden="true" /> Don
                  ponctuel
                </li>
                <li>
                  <i className="fas fa-check-circle" aria-hidden="true" />{" "}
                  Soutien mensuel (abonnement)
                </li>
                <li>
                  <i className="fas fa-check-circle" aria-hidden="true" />{" "}
                  Mécénat d'entreprise
                </li>
              </ul>
              <p>Reçus fiscaux pour tout don supérieur à 20$.</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Cette ancre est utilisée par le pied de page et l’ancienne URL privacy.html. */}
      <section className="privacy-section" id="confidentialite">
        <div className="site-container">
          <div className="section-title">
            <h2>
              <i className="fas fa-lock" aria-hidden="true" /> Politique de
              confidentialité
            </h2>
            <p>Protection de vos données personnelles</p>
          </div>
          <div className="privacy-content">
            <Reveal as="div" className="privacy-card">
              <h3>
                <i className="fas fa-database" aria-hidden="true" /> Collecte
                des informations
              </h3>
              <p>
                RESIS collecte uniquement les informations nécessaires à la
                gestion de ses membres et à l'organisation de ses activités.
              </p>
            </Reveal>
            <Reveal as="div" className="privacy-card">
              <h3>
                <i className="fas fa-shield-alt" aria-hidden="true" />{" "}
                Utilisation des données
              </h3>
              <p>
                Les informations collectées sont utilisées exclusivement dans le
                cadre des activités de l'organisme et ne sont jamais vendues à
                des tiers.
              </p>
            </Reveal>
            <Reveal as="div" className="privacy-card">
              <h3>
                <i className="fas fa-user-secret" aria-hidden="true" /> Droit
                d'accès et de rectification
              </h3>
              <p>
                Conformément à la loi, chaque membre peut demander l'accès ou la
                rectification de ses informations personnelles.
              </p>
            </Reveal>
            <Reveal as="div" className="privacy-card">
              <h3>
                <i className="fas fa-envelope" aria-hidden="true" /> Contact
                dédié
              </h3>
              <p>
                Pour toute question relative à vos données :{" "}
                <a href="mailto:info@resis.ca">info@resis.ca</a>
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="cta-governance">
        <div className="cta-content">
          <h2>Vous souhaitez contribuer à notre gouvernance ?</h2>
          <p>
            Rejoignez nos comités ou devenez bénévole pour nos instances
            régionales.
          </p>
          <div className="cta-buttons">
            <Link href="/contact" className="btn-primary">
              <i className="fas fa-envelope" aria-hidden="true" /> Nous
              contacter
            </Link>
            <a
              href="https://ee-eu.kobotoolbox.org/x/BrvjTjk1"
              target="_blank"
              className="btn-outline"
              rel="noopener noreferrer"
            >
              <i className="fas fa-user-plus" aria-hidden="true" /> Devenir
              membre
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
