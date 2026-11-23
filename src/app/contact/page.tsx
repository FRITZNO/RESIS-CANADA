import Link from "next/link";
import { pageMetadata, contactDetails } from "@/lib/site";
import { Regions } from "@/components/regions";
import {
  ContactForm,
  ContactFormProvider,
  ContactSubjectLink,
} from "@/components/contact-form";

export const metadata = pageMetadata(
  "Contact",
  "RESIS accompagne les nouveaux arrivants francophones au Québec dans leur intégration sociale, économique et communautaire. Ateliers, formations, réseautage, entraide intergénérationnelle.",
  "/contact",
);

export default function ContactPage() {
  return (
    <main id="contenu" className="page-contact">
      {/* Le formulaire et ses liens de préremplissage partagent le sujet sélectionné. */}
      <ContactFormProvider>
        <section className="page-header">
          <div className="header-content">
            <h1>
              <i className="fas fa-envelope-open-text" aria-hidden="true" />{" "}
              Nous contacter
            </h1>
            <p>
              Une question ? Une suggestion ? Notre équipe se tient à votre
              disposition dans nos 4 régions d'intervention.{" "}
            </p>
          </div>
        </section>

        <section className="contact-section">
          <div className="site-container">
            <div className="contact-grid">
              <ContactForm />

              <div className="contact-info-container">
                <div className="action-buttons">
                  <ContactSubjectLink
                    className="action-btn member-btn"
                    subject="membership"
                  >
                    <i className="fas fa-user-plus" aria-hidden="true" />
                    <span>Devenir membre</span>
                  </ContactSubjectLink>
                  <ContactSubjectLink
                    className="action-btn partner-btn"
                    subject="partnership"
                  >
                    <i className="fas fa-handshake" aria-hidden="true" />
                    <span>Proposer un partenariat</span>
                  </ContactSubjectLink>
                  <ContactSubjectLink
                    className="action-btn volunteer-btn"
                    subject="volunteer"
                  >
                    <i className="fas fa-heart" aria-hidden="true" />
                    <span>Devenir bénévole</span>
                  </ContactSubjectLink>
                </div>
                <div className="contact-details">
                  <h3>
                    <i className="fas fa-address-card" aria-hidden="true" />{" "}
                    Coordonnées
                  </h3>
                  <div className="detail-item">
                    <i className="fas fa-map-marker-alt" aria-hidden="true" />
                    <div>
                      <strong>Siège social</strong>
                      <br />
                      233 Rue Notre-Dame Est, Victoriaville, QC G6P 4B2
                    </div>
                  </div>
                  <div className="detail-item">
                    <i className="fas fa-phone-alt" aria-hidden="true" />
                    <div>
                      <strong>Téléphone</strong>
                      <br />
                      <a href={contactDetails.phoneUrl}>
                        {contactDetails.phone}
                      </a>
                    </div>
                  </div>
                  <div className="detail-item">
                    <i className="fas fa-envelope" aria-hidden="true" />
                    <div>
                      <strong>Email général</strong>
                      <br />
                      <a href={"mailto:" + contactDetails.email}>
                        {contactDetails.email}
                      </a>
                    </div>
                  </div>
                  <div className="detail-item">
                    <i className="fas fa-clock" aria-hidden="true" />
                    <div>
                      <strong>Horaires</strong>
                      <br />
                      Lundi - Vendredi : 9h à 17h
                    </div>
                  </div>
                </div>
                <div className="social-contact">
                  <h3>
                    <i className="fas fa-share-alt" aria-hidden="true" />{" "}
                    Suivez-nous
                  </h3>
                  <div className="social-icons">
                    <a
                      href="https://www.facebook.com/ResisCanada"
                      target="_blank"
                      className="social-icon facebook"
                      rel="noopener noreferrer"
                      aria-label="Facebook"
                    >
                      <i className="fab fa-facebook-f" aria-hidden="true" />
                    </a>
                    <a
                      href="https://www.youtube.com/@R%C3%89SISConnexions"
                      target="_blank"
                      className="social-icon youtube"
                      rel="noopener noreferrer"
                      aria-label="YouTube"
                    >
                      <i className="fab fa-youtube" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Regions />

        {/* L’attribut name commun aux éléments details laisse une seule réponse ouverte à la fois. */}
        <section className="faq-section">
          <div className="site-container">
            <h2>
              <i className="fas fa-question-circle" aria-hidden="true" /> Foire
              aux questions
            </h2>
            <div className="faq-grid">
              <details className="faq-item" name="questions">
                <summary className="faq-question">
                  <i className="fas fa-chevron-right" aria-hidden="true" />
                  <span>Comment devenir membre du RESIS ?</span>
                </summary>
                <div className="faq-answer">
                  <p>Pour devenir membre, vous pouvez :</p>
                  <ul>
                    <li>
                      Cliquer sur le bouton <strong>"Devenir membre"</strong>{" "}
                      ci-dessus
                    </li>
                    <li>
                      Remplir le formulaire de contact avec le sujet "Devenir
                      membre"
                    </li>
                    <li>
                      Nous envoyer un email à{" "}
                      <a href="mailto:info@resis.ca">info@resis.ca</a>
                    </li>
                  </ul>
                  <p>
                    La cotisation annuelle est de <strong>120$</strong>. Le
                    paiement peut se faire en ligne ou par chèque.{" "}
                  </p>
                  <ContactSubjectLink className="faq-link" subject="membership">
                    Je veux devenir membre →
                  </ContactSubjectLink>
                </div>
              </details>
              <details className="faq-item" name="questions">
                <summary className="faq-question">
                  <i className="fas fa-chevron-right" aria-hidden="true" />
                  <span>Quels sont les avantages d'être membre ?</span>
                </summary>
                <div className="faq-answer">
                  <ul>
                    <li>Participation gratuite à toutes nos activités</li>
                    <li>Accès aux webinaires et ateliers de formation</li>
                    <li>Droit de vote à l'Assemblée générale</li>
                    <li>Accès privilégié à nos partenaires</li>
                    <li>Réseautage avec d'autres membres</li>
                  </ul>
                </div>
              </details>
              <details className="faq-item" name="questions">
                <summary className="faq-question">
                  <i className="fas fa-chevron-right" aria-hidden="true" />
                  <span>Où se déroulent les activités ?</span>
                </summary>
                <div className="faq-answer">
                  <p>
                    Nos activités se déroulent dans les{" "}
                    <strong>4 régions</strong> que nous couvrons :
                  </p>
                  <ul>
                    <li>
                      <strong>Montréal</strong> : Activités urbaines et ateliers
                    </li>
                    <li>
                      <strong>Capitale-Nationale</strong> : Sorties culturelles
                      et patrimoniales
                    </li>
                    <li>
                      <strong>Centre-du-Québec</strong> : Activités au siège
                      social et rencontres
                    </li>
                    <li>
                      <strong>Estrie</strong> : Projets innovants et
                      collaboratifs
                    </li>
                  </ul>
                  <p>
                    Certaines activités sont également proposées{" "}
                    <strong>en ligne</strong> (webinaires, réunions
                    virtuelles).{" "}
                  </p>
                </div>
              </details>
              <details className="faq-item" name="questions">
                <summary className="faq-question">
                  <i className="fas fa-chevron-right" aria-hidden="true" />
                  <span>Comment proposer un partenariat ?</span>
                </summary>
                <div className="faq-answer">
                  <p>
                    Nous sommes ouverts aux partenariats avec les organismes
                    communautaires, entreprises et institutions.
                  </p>
                  <p>Pour proposer un partenariat :</p>
                  <ul>
                    <li>
                      Utilisez le formulaire avec le sujet{" "}
                      <strong>"Proposer un partenariat"</strong>
                    </li>
                    <li>
                      Contactez-nous directement à{" "}
                      <a href="mailto:info@resis.ca">info@resis.ca</a>
                    </li>
                  </ul>
                  <ContactSubjectLink
                    className="faq-link"
                    subject="partnership"
                  >
                    Proposer un partenariat →
                  </ContactSubjectLink>
                </div>
              </details>
              <details className="faq-item" name="questions">
                <summary className="faq-question">
                  <i className="fas fa-chevron-right" aria-hidden="true" />
                  <span>Puis-je faire du bénévolat au sein du RESIS ?</span>
                </summary>
                <div className="faq-answer">
                  <p>
                    Absolument ! Le bénévolat est au cœur de notre organisation.
                    Vous pouvez vous impliquer dans :
                  </p>
                  <ul>
                    <li>
                      Nos comités (Programmes, Loisirs, Communication,
                      Financement)
                    </li>
                    <li>Comme animateur régional</li>
                    <li>Comme mentor pour les nouveaux arrivants</li>
                  </ul>
                  <ContactSubjectLink className="faq-link" subject="volunteer">
                    Devenir bénévole →
                  </ContactSubjectLink>
                </div>
              </details>
              <details className="faq-item" name="questions">
                <summary className="faq-question">
                  <i className="fas fa-chevron-right" aria-hidden="true" />
                  <span>Comment sont gérées les cotisations ?</span>
                </summary>
                <div className="faq-answer">
                  <p>
                    Les cotisations sont gérées de manière transparente par
                    notre trésorier. Les comptes sont audités annuellement et
                    présentés à l'Assemblée générale. Un reçu fiscal est délivré
                    pour tout don supérieur à 20$.
                  </p>
                  <Link href="/governance" className="faq-link">
                    Voir notre page gouvernance →
                  </Link>
                </div>
              </details>
            </div>
          </div>
        </section>

        <section className="cta-contact">
          <div className="cta-content">
            <h2>Prêt à rejoindre notre communauté ?</h2>
            <p>
              Devenez membre du RESIS et bénéficiez de tous nos services
              d'accompagnement.
            </p>
            <div className="cta-buttons">
              <ContactSubjectLink className="btn-primary" subject="membership">
                <i className="fas fa-user-plus" aria-hidden="true" /> Devenir
                membre
              </ContactSubjectLink>
              <ContactSubjectLink className="btn-outline" subject="info">
                <i className="fas fa-envelope" aria-hidden="true" /> Demander
                des informations
              </ContactSubjectLink>
              <ContactSubjectLink className="btn-outline" subject="volunteer">
                <i className="fas fa-heart" aria-hidden="true" /> Devenir
                bénévole
              </ContactSubjectLink>
            </div>
          </div>
        </section>
      </ContactFormProvider>
    </main>
  );
}
