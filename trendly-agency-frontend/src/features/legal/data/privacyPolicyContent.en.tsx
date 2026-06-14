import type {
  PolicyAppendixRow,
  PolicyContent,
  PolicyMeta,
  PolicySection,
  PolicyUiStrings,
} from "@/features/legal/data/types";

const META: PolicyMeta = {
  revision: "No. 1",
  effectiveDate: "20.04.2026",
  operator: 'OOO "USER GENERATED CONTENT"',
  platformUrl: "https://trendly.uz/",
  contactEmail: "trendlyuzbekistan@gmail.com",
  contactAddress: "Posira MFY, Boghishamol Street, building 260-a",
  legalAddress: "Posira MFY, Boghishamol Street, building 260-a",
  postalAddress:
    "100054, Republic of Uzbekistan, Tashkent, Yunusabad district, Posira MFY, Boghishamol Street, building 260-a.",
  inn: "312619985",
  responsiblePerson: "Mirjalilov Aziz Dilafkor ugli, Director",
};

const UI: PolicyUiStrings = {
  documentTitle: "Privacy Policy — Trendly",
  pageHeading:
    "Privacy Policy on the Processing and Protection of Personal Data of the Trendly Platform",
  revisionLabel: "Revision",
  effectiveDateLabel: "Effective date",
  operatorLabel: "Personal data operator",
  platformLabel: "Platform",
  platformValuePrefix: "Trendly, available at:",
  contactEmailLabel: "Contact e-mail",
  contactAddressLabel: "Address for inquiries",
  introParagraph:
    "This Privacy Policy defines the procedure for processing and protecting the personal data of Users of the Trendly Platform, as well as the rights of Users and the obligations of the Operator when processing personal data. The document has been prepared with regard to the legislation of the Republic of Uzbekistan on personal data and, where applicable, the requirements of the EU General Data Protection Regulation (GDPR).",
  operatorDetailsHeading: "18. Operator details",
  fullNameLabel: "Full name",
  legalAddressLabel: "Legal address",
  postalAddressLabel: "Postal address",
  innLabel: "TIN",
  responsiblePersonLabel: "Responsible person / position",
  appendixHeading: "Appendix 1. Personal data processing map",
  appendixIntro:
    "This map describes the main categories of personal data, processing purposes, legal bases, indicative retention periods and categories of recipients. The specific set of data and retention periods depend on the User's role, Platform functionality, Campaign terms, legal requirements and the Operator's actual processes.",
  appendixColumns: {
    category: "Data category",
    purpose: "Processing purpose",
    legalBasis: "Legal basis",
    retention: "Retention period / criterion",
    recipients: "Categories of recipients",
  },
};

const SECTIONS: PolicySection[] = [
  {
    number: "1",
    title: "General provisions",
    paragraphs: [
      {
        id: "1.1",
        text: 'This Privacy Policy on the processing and protection of personal data (the "Policy") applies to the personal data of Users of the Trendly Platform. For the purposes of this Policy, a User means any natural person whose personal data is processed in connection with visiting, registering on, or using the Platform, including Influencers, Brand representatives, Agency representatives, site visitors, applicants and persons contacting support. Other terms are used as defined in the Trendly Offer, unless this Policy expressly provides otherwise.',
      },
      {
        id: "1.2",
        text: "For the purposes of this Policy, User roles are defined in accordance with the Trendly Offer and other Platform documents. Unless this Policy expressly provides otherwise, Brand, Influencer, Agency, Partner, Processor and Recipient of personal data are the persons and roles defined in the corresponding Trendly Platform documents. In the event of conflicting terms, this Policy applies to personal data processing, and the Trendly Offer applies to Platform usage terms and contractual relations.",
      },
      {
        id: "1.3",
        text: "Before completing registration on the Platform, the User is given the opportunity to review this Policy, and the User confirms such review and gives consent to the processing of personal data by performing an active confirming action in the Platform interface. By accepting this Policy, the User consents to the processing of personal data defined by this Policy and qualifying as personal data under the legislation of the Republic of Uzbekistan, for the purposes, in the manner and on the terms set out in this Policy. Without such consent, registration and use of functionality that requires processing of personal data are not possible. If separate consent is required for specific operations, such consent is requested separately before the relevant processing begins.",
      },
      {
        id: "1.4",
        text: "This Policy applies together with the Trendly Offer, Cookie Policy and any separate consents of the User, where such documents or consents govern personal data processing on the Platform. In the event of any conflict between this Policy and other Platform documents on personal data processing matters, the provisions of this Policy and the requirements of applicable law shall apply.",
      },
      {
        id: "1.5",
        text: "The Operator organises the processing, storage and transfer of personal data in accordance with the legislation of the Republic of Uzbekistan on personal data. Where requirements for storage in the territory of the Republic of Uzbekistan, registration of personal data databases and/or special rules on cross-border transfer apply to particular categories of personal data, databases or processing operations, the Operator takes measures to comply with such requirements. Where the GDPR or other foreign data protection legislation applies to the processing, the Operator takes measures to comply with such requirements to the applicable extent.",
      },
    ],
  },
  {
    number: "2",
    title: "Terms and definitions",
    paragraphs: [
      {
        id: "2.1",
        text: (
          <>
            <p>The following terms are used for the purposes of this Policy:</p>
            <dl className="flex flex-col gap-3">
              <div>
                <dt className="text-foreground font-semibold">Personal data</dt>
                <dd>
                  any information recorded on electronic, paper and/or other tangible media that
                  relates to an identified natural person or makes it possible to identify them
                  directly or indirectly.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Data subject</dt>
                <dd>
                  a natural person to whom personal data relates. Within the Platform, such a
                  subject may be a User, an Influencer, a Brand representative, an Agency
                  representative, a site visitor, an applicant, a person contacting support, or any
                  other natural person whose personal data is processed by the Operator.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">User</dt>
                <dd>
                  any natural person who visits the Platform, registers on it, signs in, uses the
                  Platform functionality, acts on behalf of a Brand or Agency, posts or accepts
                  Campaign terms, uploads materials, receives payments, submits inquiries or
                  otherwise interacts with the Platform.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Operator</dt>
                <dd>
                  the legal entity that, independently or together with engaged persons, organises
                  and/or carries out personal data processing and defines the purposes, composition
                  and methods of such processing.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Owner of a personal data database</dt>
                <dd>
                  the person who owns a personal data database and determines the order of
                  possession, use and disposal of such a database within the limits set by law.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Personal data database</dt>
                <dd>
                  an information system or structured array of personal data in which personal data
                  is stored and processed with or without the use of technical means.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Processing of personal data</dt>
                <dd>
                  any action or set of actions performed on personal data, including collection,
                  recording, systematisation, storage, modification, supplementation, use,
                  provision, transfer, dissemination, anonymisation, blocking and destruction.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Collection of personal data</dt>
                <dd>
                  the Operator obtaining personal data directly from the User, through the User's
                  actions on the Platform, through Platform interfaces, from partners and/or third
                  parties on a lawful basis, and from other sources where permitted by applicable
                  law.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Use of personal data</dt>
                <dd>
                  actions with personal data aimed at achieving previously stated processing
                  purposes, including User registration, providing access to the Platform,
                  supporting Campaigns, processing payments, moderation, analytics, support,
                  resolving disputes, ensuring security and complying with legal requirements.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Consent of the data subject</dt>
                <dd>
                  a free, specific, informed and unambiguous expression of the data subject's will
                  to process their personal data, made by an active confirming action, including
                  ticking a separate, non-pre-filled checkbox in the interface, signing an
                  electronic document, confirming via OTP/code or any other action that allows the
                  fact, content, date and version of the consent to be evidenced.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Third party</dt>
                <dd>
                  any person who is not the data subject, the Operator or a person acting on behalf
                  of the Operator, to whom personal data may be transferred on a lawful basis and
                  within the stated processing purposes.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Processor / engaged person</dt>
                <dd>
                  a person who processes personal data on behalf of the Operator and within the
                  purposes and instructions defined by the Operator.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Recipients of personal data</dt>
                <dd>
                  persons or categories of persons to whom the Operator may transfer personal data
                  within the stated processing purposes, including payment providers, banks, SMS and
                  e-mail operators, cloud and server infrastructure providers, CRM/helpdesk systems,
                  analytics services, moderation contractors, technical contractors, accounting and
                  legal consultants, and government authorities in cases provided by law.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">
                  Cross-border transfer of personal data
                </dt>
                <dd>
                  the transfer of personal data outside the Republic of Uzbekistan to a foreign
                  state, a foreign natural or legal person, or an international organisation in the
                  cases and manner provided by applicable law.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Anonymisation of personal data</dt>
                <dd>
                  actions as a result of which it becomes impossible to attribute personal data to a
                  specific subject without the use of additional information.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Blocking of personal data</dt>
                <dd>
                  temporary suspension of personal data processing where required to verify their
                  accuracy, the lawfulness of the processing, to consider a data subject's request
                  or to comply with legal requirements.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Destruction of personal data</dt>
                <dd>
                  actions as a result of which personal data becomes irrecoverable and can no longer
                  be used to identify the data subject.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Personal data security incident</dt>
                <dd>
                  a security breach that has led or may lead to the accidental or unlawful
                  destruction, loss, alteration, unauthorised disclosure of, or access to, personal
                  data.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Platform</dt>
                <dd>
                  the Trendly digital platform, including the website, mobile application, personal
                  cabinets, interfaces, databases, integrations, forms, services, technical
                  solutions and other digital tools used for interaction between Brands,
                  Influencers, Agencies and other Users.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Campaign</dt>
                <dd>
                  an offer, task, project or other form of interaction between a Brand, Influencer
                  and/or Agency posted via the Platform, containing cooperation terms, content
                  requirements, deadlines, remuneration, the procedure for confirming completion and
                  any other terms required to perform the relevant interaction.
                </dd>
              </div>
              <div>
                <dt className="text-foreground font-semibold">Partners</dt>
                <dd>
                  persons and organisations, including banks, payment institutions, cloud and
                  communication services, analytics services, advertising accounts, government
                  authorities and authorised organisations, with which the Operator has contractual
                  relations or interacts on another lawful basis, and whose services, systems or
                  functions are used to operate the Platform. Depending on the nature of the
                  services and processing purposes, Partners may act as independent
                  controllers/operators, joint controllers/operators, processors, recipients of
                  personal data or third parties, and carry out processing in accordance with
                  applicable law, their own policies where applicable, and/or agreements with the
                  Operator.
                </dd>
              </div>
            </dl>
          </>
        ),
      },
      {
        id: "2.2",
        text: "The main terms used in this Policy are defined in section 2 of this Policy, the Trendly Offer, the User Agreement and/or other Platform documents. Terms not expressly defined in those documents are used in their generally accepted meaning, and where such terms have a specific legal meaning, in the meaning established by applicable law.",
      },
    ],
  },
  {
    number: "3",
    title: "Composition of personal data",
    paragraphs: [
      {
        id: "3.1",
        text: (
          <>
            <p>
              Depending on the User's role, the functionality used and the nature of the interaction
              with the Platform, the Operator may process the following categories of personal data:
            </p>
            <ol className="flex list-none flex-col gap-2 pl-0">
              <li>
                <span className="text-foreground font-medium">3.1.1.</span> identification data:
                surname, first name, patronymic, date of birth, gender, citizenship, language of
                communication, profile photo, image and other information voluntarily provided in
                the account;
              </li>
              <li>
                <span className="text-foreground font-medium">3.1.2.</span> contact data: phone
                number, e-mail address, mailing address, logins, account identifiers, information on
                means of communication and notification channels;
              </li>
              <li>
                <span className="text-foreground font-medium">3.1.3.</span> company, Brand or Agency
                data: name, representative's position, TIN, banking and registration details,
                information about the representative, information for concluding and performing
                contracts;
              </li>
              <li>
                <span className="text-foreground font-medium">3.1.4.</span> data required for
                posting, reviewing, accepting, performing and completing Campaigns, including
                Campaign terms, applications, materials, posting confirmations, statuses, reports
                and information for calculating remuneration;
              </li>
              <li>
                <span className="text-foreground font-medium">3.1.5.</span> document data and
                information required for identification, integrity checks, compliance with legal
                requirements, KYC/AML procedures, tax accounting and bookkeeping, where such
                processing is necessary;
              </li>
              <li>
                <span className="text-foreground font-medium">3.1.6.</span> data obtained via social
                networks, advertising accounts, API integrations, payment, identification, analytics
                and other partner services connected by the User/Operator, including account
                identifiers, public and authorised profile information, statistics, metrics,
                reports, statuses, connection information and other data to which access has been
                granted by the User or obtained by the Operator on another lawful basis;
              </li>
              <li>
                <span className="text-foreground font-medium">3.1.7.</span> technical and device
                data: IP address, cookies, user agent, browser information, operating system, time
                zone, interface language, log files, network parameters, device identifiers, dates
                and times of actions on the Platform;
              </li>
              <li>
                <span className="text-foreground font-medium">3.1.8.</span> data on User actions on
                the Platform: registration, sign-in, page views, transitions, clicks, file uploads,
                applications, Campaign statuses, messaging, support inquiries, reviews, complaints,
                moderation results, history of operations and payments;
              </li>
              <li>
                <span className="text-foreground font-medium">3.1.9.</span> other information
                voluntarily provided by the User to the Operator within specific Platform
                functionality and required for the previously stated processing purposes.
              </li>
            </ol>
          </>
        ),
      },
      {
        id: "3.2",
        text: "The Operator does not seek to collect excessive personal data and proceeds from the principle of processing sufficiency. If certain information is not required for a specific purpose, the Operator may refrain from requesting it or delete it once it is no longer needed.",
      },
      {
        id: "3.3",
        text: "The User is obliged to provide accurate, up-to-date and lawfully obtained information. If the User provides the Operator with personal data of third parties, the User confirms that there is a lawful basis for such transfer, including the consent of the relevant person where such consent is required by law. The User is responsible for the consequences of providing inaccurate, outdated, unlawfully obtained data or data that infringes the rights of third parties.",
      },
    ],
  },
  {
    number: "4",
    title: "Purposes of personal data processing",
    paragraphs: [
      {
        id: "4.1",
        text: (
          <>
            <p>
              The Operator processes personal data for predefined, lawful and fair purposes,
              including:
            </p>
            <ol className="flex list-none flex-col gap-2 pl-0">
              <li>
                <span className="text-foreground font-medium">4.1.1.</span> creation, confirmation
                and maintenance of the User's account, providing access to the Platform and its
                functionality;
              </li>
              <li>
                <span className="text-foreground font-medium">4.1.2.</span> enabling the posting,
                review, acceptance, performance and completion of Campaigns, including the
                publication of Campaign terms by the Brand, the response or acceptance of a Campaign
                by the Influencer, the exchange of materials, confirmation of task completion,
                calculation of remuneration, dispute resolution, reporting and performance of the
                terms agreed by the parties through the Platform's functionality;
              </li>
              <li>
                <span className="text-foreground font-medium">4.1.3.</span> conclusion, performance,
                amendment and termination of contracts (campaigns), processing orders, applications,
                payments, refunds, disputes, claims and inquiries;
              </li>
              <li>
                <span className="text-foreground font-medium">4.1.4.</span> carrying out checks,
                moderation, prevention of fraud, abuse, circumvention of rules, duplicates, fake
                activity, unfair conduct and infringement of third-party rights;
              </li>
              <li>
                <span className="text-foreground font-medium">4.1.5.</span> keeping accounting, tax,
                management and other mandatory records, complying with legal requirements and lawful
                requests of authorised bodies;
              </li>
              <li>
                <span className="text-foreground font-medium">4.1.6.</span> sending service
                messages, account activity notifications, confirmation codes, security alerts,
                Campaign status updates, settlement notices and other significant action
                notifications;
              </li>
              <li>
                <span className="text-foreground font-medium">4.1.7.</span> improving the quality of
                the Platform, testing, analytics, audit, developing new features, statistical
                research, anonymised reporting and marketing improvements;
              </li>
              <li>
                <span className="text-foreground font-medium">4.1.8.</span> ensuring information
                security, backups, recovery, incident investigation and the protection of the rights
                and lawful interests of the Operator, Users and Partners;
              </li>
              <li>
                <span className="text-foreground font-medium">4.1.9.</span> sending news, offers,
                marketing and advertising materials where separate consent or another appropriate
                legal basis exists, taking into account the User's right to opt out of such
                communications.
              </li>
            </ol>
          </>
        ),
      },
      {
        id: "4.2",
        text: "The Operator does not process personal data for purposes incompatible with those for which they were originally collected, unless expressly permitted by law, this Policy or a separate consent of the data subject.",
      },
      {
        id: "4.3",
        text: "If the Operator intends to process personal data for a new purpose incompatible with the previously stated purposes, the Operator will obtain separate consent from the User before such processing begins, unless otherwise permitted by applicable law.",
      },
    ],
  },
  {
    number: "5",
    title: "Legal bases for processing",
    paragraphs: [
      {
        id: "5.1",
        text: (
          <>
            <p>The Operator processes personal data on one or more of the following bases:</p>
            <ol className="flex list-none flex-col gap-2 pl-0">
              <li>
                <span className="text-foreground font-medium">5.1.1.</span> the User's consent;
              </li>
              <li>
                <span className="text-foreground font-medium">5.1.2.</span> the necessity to
                conclude and perform a contract, Offer, Campaign terms or other agreement to which
                the User is a party or representative;
              </li>
              <li>
                <span className="text-foreground font-medium">5.1.3.</span> the necessity to fulfil
                the Operator's obligations imposed by the legislation of the Republic of Uzbekistan
                or other applicable law;
              </li>
              <li>
                <span className="text-foreground font-medium">5.1.4.</span> the necessity to protect
                the rights and lawful interests of the Operator, Users, Partners and third parties,
                provided this does not infringe the rights and freedoms of the data subject;
              </li>
              <li>
                <span className="text-foreground font-medium">5.1.5.</span> the necessity to review
                inquiries, claims, complaints and disputes, prevent fraud and ensure the security
                and protection of the Platform;
              </li>
              <li>
                <span className="text-foreground font-medium">5.1.6.</span> other grounds expressly
                provided by applicable law.
              </li>
            </ol>
          </>
        ),
      },
      {
        id: "5.2",
        text: "Where processing requires User consent, such consent is given through an active confirming action by the User: ticking a separate, non-pre-filled checkbox in the interface, clicking a confirmation button accompanied by clear consent text, signing an electronic document, confirming via OTP/code, or in any other manner that allows the fact, content, date and version of the consent to be evidenced.",
      },
      {
        id: "5.3",
        text: "Silence, inactivity, pre-ticked boxes and the mere continued use of the Platform do not constitute consent where applicable law requires separate consent.",
      },
      {
        id: "5.4",
        text: "The User has the right to withdraw consent in the manner specified in this Policy or in the Platform interface. Withdrawal of consent does not affect the lawfulness of processing carried out before such withdrawal and does not stop processing if it is necessary for the Operator on another lawful basis, including performance of a contract, compliance with the law, accounting and tax records, protection of rights or dispute resolution.",
      },
      {
        id: "5.5",
        text: "Marketing communications, non-essential cookies/analytics, publication of certain profile data, receipt of data from certain Partners and other operations that require separate consent are carried out only where such consent has been given, unless otherwise permitted by applicable law.",
      },
    ],
  },
  {
    number: "6",
    title: "Procedure for processing personal data",
    paragraphs: [
      {
        id: "6.1",
        text: "Personal data is processed by the Operator automatically using the Platform and its information systems, as well as manually by the Operator's employees and/or engaged persons where this is necessary to provide support, moderation, handle inquiries and disputes, make payments, keep records, ensure Platform security or comply with legal requirements.",
      },
      {
        id: "6.2",
        text: (
          <>
            <p>The Operator obtains personal data:</p>
            <ol className="flex list-none flex-col gap-2 pl-0">
              <li>
                <span className="text-foreground font-medium">6.2.1.</span> directly from the User
                when registering, completing the profile, responding to a Campaign, uploading
                materials, undergoing checks or contacting support;
              </li>
              <li>
                <span className="text-foreground font-medium">6.2.2.</span> from the User's actions
                on the Platform;
              </li>
              <li>
                <span className="text-foreground font-medium">6.2.3.</span> from Brands, Agencies
                and other Users where they have a lawful basis for transferring such data;
              </li>
              <li>
                <span className="text-foreground font-medium">6.2.4.</span> from payment,
                communication, analytics, identification services, social networks, advertising
                accounts, API integrations and other Partners, where such transfer is required for
                the Platform's operation, takes place with the User's consent or on another lawful
                basis and complies with applicable law;
              </li>
              <li>
                <span className="text-foreground font-medium">6.2.5.</span> from publicly available
                sources, where permitted by law and connected to the previously stated processing
                purposes.
              </li>
            </ol>
          </>
        ),
      },
      {
        id: "6.3",
        text: "Within the purposes specified in this Policy, the Operator may perform actions necessary for processing personal data, including collection, recording, systematisation, storage, clarification, updating, use, transfer, provision, matching, anonymisation, blocking, deletion and destruction of the data.",
      },
      {
        id: "6.4",
        text: "The Operator takes reasonable measures to maintain the accuracy of personal data and may request confirmation or update of information where necessary to perform obligations, ensure security or comply with the law.",
      },
    ],
  },
  {
    number: "7",
    title: "Cookies, analytics and similar technologies",
    paragraphs: [
      {
        id: "7.1",
        text: "The Platform may use cookies, SDKs, pixels, tags, browser local storage, event logs and other similar technologies to ensure the service's operability, authorisation, settings retention, account protection, analytics, statistics, interface improvement and, where there is a legal basis, advertising communication.",
      },
      {
        id: "7.2",
        text: "Cookies and similar technologies that are necessary for the Platform's operation may be used without separate consent, where permitted by applicable law. Non-essential analytical, advertising and marketing cookies are used where the User has consented, where such consent is required by law.",
      },
      {
        id: "7.3",
        text: "The User may change browser or device settings, restrict the storage of cookies or delete them. However, such actions may affect the availability of certain Platform functions or its correct operation.",
      },
      {
        id: "7.4",
        text: "If the Platform interface provides a separate mechanism for managing cookies or similar technologies, the User's decisions made through such mechanism apply to the extent and for the term provided by the corresponding interface or the Cookie Policy.",
      },
    ],
  },
  {
    number: "8",
    title: "Transfer of personal data to third parties",
    paragraphs: [
      {
        id: "8.1",
        text: "The Operator transfers personal data, or entrusts its processing, to third parties only where this is necessary to achieve the stated processing purposes, perform a contract or Campaign terms, provide Platform functionality, process payments, communicate with the User, host content, store data, conduct analytics, provide technical support, ensure security, resolve disputes, recover debts or comply with legal requirements.",
      },
      {
        id: "8.2",
        text: "Such persons may include banks and payment providers, SMS and e-mail operators, cloud and server infrastructure providers, CRM and helpdesk systems, web analytics services, anti-fraud solutions, moderation and technical support contractors, accounting and legal consultants, integration partners, advertising accounts, as well as other contractors of the Operator to whom transfer is necessary for a lawful processing purpose.",
      },
      {
        id: "8.3",
        text: "The Operator transfers personal data to government authorities, courts, law enforcement, tax, supervisory and other authorised bodies only in the cases, manner and to the extent provided by law. Unless prohibited by law, a judicial act or the requirement of an authorised body, the Operator may notify the User of receipt of such a request.",
      },
      {
        id: "8.4",
        text: "The transfer of personal data pursuant to a lawful request of an authorised body is not a personal data security incident if such transfer is carried out in the manner and to the extent provided by law.",
      },
      {
        id: "8.5",
        text: "The Operator requires engaged persons to maintain confidentiality, apply appropriate protective measures and use personal data only within the scope of the assignment received or their own lawful basis.",
      },
      {
        id: "8.6",
        text: "The list of main categories of recipients of personal data, transfer purposes and categories of transferred data is set out in Appendix 1 to this Policy. The Operator may publish on the Platform a separate up-to-date list of the main suppliers, processors and other recipients of personal data, including their name, role in personal data processing, categories of transferred data, transfer purposes and, where necessary, the country in which such recipient is located. Such list may be updated by the Operator as the composition of suppliers, processors, integration partners and other recipients of personal data changes.",
      },
    ],
  },
  {
    number: "9",
    title: "Cross-border transfer and localisation of data",
    paragraphs: [
      {
        id: "9.1",
        text: "Where cross-border transfer of personal data is required for the Platform's operation, storage of backups, analytics, communications, cloud infrastructure or other lawful purposes, such transfer is carried out in compliance with the legislation of the Republic of Uzbekistan and, where applicable, the GDPR.",
      },
      {
        id: "9.2",
        text: "The Operator ensures storage and processing of personal data in accordance with the requirements of the legislation of the Republic of Uzbekistan, including localisation requirements for particular categories of personal data, where such requirements apply to the relevant data and processing operations.",
      },
      {
        id: "9.3",
        text: "Personal data not subject to mandatory storage in the territory of the Republic of Uzbekistan may be processed outside its territory subject to the conditions and protective measures provided by law.",
      },
      {
        id: "9.4",
        text: "By using the Platform and providing the relevant consent where required, the User understands that certain technology providers, communication services and other contractors of the Operator may be located outside the Republic of Uzbekistan, provided that such organisation of processing does not contradict applicable law.",
      },
      {
        id: "9.5",
        text: "Where the GDPR applies to the processing and personal data is transferred outside the European Economic Area, the Operator takes the applicable measures to ensure the lawfulness of such transfer, including the use of contractual, organisational and technical safeguards to the extent required by the GDPR.",
      },
    ],
  },
  {
    number: "10",
    title: "Retention periods for personal data",
    paragraphs: [
      {
        id: "10.1",
        text: "Personal data is retained no longer than required by the processing purposes, the terms of the contract, the term of consent, mandatory document and information retention periods, and the need to protect the rights and lawful interests of the Operator and other persons.",
      },
      {
        id: "10.2",
        text: "Upon achieving the processing purposes, expiry of the retention period, withdrawal of consent or where other legal grounds cease to apply, personal data is subject to destruction, anonymisation or blocking, unless longer retention is required by law or for dispute resolution, performance of an obligation, accounting, tax or other mandatory records.",
      },
      {
        id: "10.3",
        text: "The Operator may retain anonymised data without any time limit if such data no longer makes it possible to identify the data subject directly or indirectly.",
      },
      {
        id: "10.4",
        text: "Indicative criteria for retention periods by data category are set out in Appendix 1. Specific periods may differ depending on applicable law, the nature of the contract, the Campaign status, the existence of a dispute, claim, audit or mandatory record-keeping.",
      },
    ],
  },
  {
    number: "11",
    title: "Rights of the data subject",
    paragraphs: [
      {
        id: "11.1",
        text: (
          <>
            <p>The data subject has the right to:</p>
            <ol className="flex list-none flex-col gap-2 pl-0">
              <li>
                <span className="text-foreground font-medium">11.1.1.</span> receive information
                about the processing of their personal data to the extent provided by law;
              </li>
              <li>
                <span className="text-foreground font-medium">11.1.2.</span> request clarification,
                supplementation, correction, blocking or destruction of their personal data if it is
                incomplete, outdated, inaccurate, unlawfully obtained or not required for the stated
                processing purpose;
              </li>
              <li>
                <span className="text-foreground font-medium">11.1.3.</span> withdraw previously
                given consent for the processing of personal data in a form permitted by law;
              </li>
              <li>
                <span className="text-foreground font-medium">11.1.4.</span> object to processing in
                the cases provided by law;
              </li>
              <li>
                <span className="text-foreground font-medium">11.1.5.</span> request the cessation
                or restriction of processing, where such right is provided by applicable law;
              </li>
              <li>
                <span className="text-foreground font-medium">11.1.6.</span> obtain a copy of their
                personal data or request data portability, where such right applies under the GDPR
                or other applicable law;
              </li>
              <li>
                <span className="text-foreground font-medium">11.1.7.</span> appeal the Operator's
                actions or omissions to the authorised state body or to a court;
              </li>
              <li>
                <span className="text-foreground font-medium">11.1.8.</span> exercise other rights
                provided by the legislation of the Republic of Uzbekistan, the GDPR or other
                applicable law.
              </li>
            </ol>
          </>
        ),
      },
      {
        id: "11.2",
        text: "To exercise their rights, the data subject may submit a request to the Operator using the contact details specified in this Policy. The Operator may request information necessary to identify the applicant and verify their authority.",
      },
      {
        id: "11.3",
        text: "The Operator considers requests from data subjects within the timeframes set by applicable law and takes measures based on the outcome of the request within the limits of its obligations and technical capabilities.",
      },
    ],
  },
  {
    number: "12",
    title: "Obligations of the User",
    paragraphs: [
      {
        id: "12.1",
        text: "The User is obliged to provide accurate and up-to-date personal data, update it promptly upon changes, comply with legal requirements and not post information about third parties on the Platform without sufficient legal basis.",
      },
      {
        id: "12.2",
        text: "The User is responsible for the security of their credentials, devices, passwords, confirmation codes and other means of accessing the Platform. If unauthorised access is suspected, the User must immediately notify the Operator.",
      },
      {
        id: "12.3",
        text: "The User must not use the Platform for the unlawful collection, publication, dissemination or transfer of personal data of third parties.",
      },
    ],
  },
  {
    number: "13",
    title: "Measures to protect personal data",
    paragraphs: [
      {
        id: "13.1",
        text: "The Operator takes the necessary legal, organisational and technical measures to protect personal data from accidental or unlawful access, destruction, alteration, blocking, copying, dissemination, provision, loss and other unauthorised actions.",
      },
      {
        id: "13.2",
        text: "Such measures may include access control, user and administrator action logging, internal regulations, contractual confidentiality obligations, backups, antivirus protection, incident detection tools, encryption where technically feasible, log audits, staff training and other security measures commensurate with the nature of the data processed and the risks involved.",
      },
      {
        id: "13.3",
        text: "The Operator takes the necessary organisational and technical measures to protect personal data within the Platform, its information systems and processing operations under the Operator's control. The Operator is not responsible for actions, omissions, failures, security incidents or other circumstances arising outside the Operator's area of control, including the operation of communication networks, the User's devices, third-party sites, applications, payment, communication, analytics, social, advertising and other external services.",
      },
      {
        id: "13.4",
        text: "If a personal data security incident is detected, the Operator takes measures to contain it, assess the consequences, eliminate the causes and, where required by applicable law, notify data subjects and/or authorised bodies.",
      },
    ],
  },
  {
    number: "14",
    title: "Processing of minors' data",
    paragraphs: [
      {
        id: "14.1",
        text: "If the Platform functionality may be used by minors, the processing of their personal data is carried out taking into account legal requirements and, where required, with the consent of parents, adopters, guardians or other legal representatives.",
      },
      {
        id: "14.2",
        text: "The Operator may request confirmation of age, legal representative status or relevant consent where this is necessary for the lawfulness of the processing.",
      },
      {
        id: "14.3",
        text: "If the Operator becomes aware that a minor's personal data is being processed without the necessary consent of a legal representative, the Operator may restrict access to the relevant functionality, request confirmation of consent or delete the relevant data if its further processing has no lawful basis.",
      },
    ],
  },
  {
    number: "15",
    title: "Links to third-party resources",
    paragraphs: [
      {
        id: "15.1",
        text: "The Platform may contain links to websites, applications, payment pages, social networks, messengers and other third-party resources. The Operator does not control such resources and is not responsible for their content, security or personal data processing policies.",
      },
      {
        id: "15.2",
        text: "The User is obliged to review the privacy policy of the relevant third-party resource before using it.",
      },
    ],
  },
  {
    number: "16",
    title: "User inquiries and communication procedure",
    paragraphs: [
      {
        id: "16.1",
        text: 'On matters relating to personal data processing, the User may contact the Operator using the details set out in the "Operator details" section at the end of this Policy.',
      },
      {
        id: "16.2",
        text: "The request must contain information sufficient to identify the applicant, a description of the subject of the request and contact details for sending a reply. The Operator may refuse to disclose information to a person whose identity or authority has not been sufficiently confirmed.",
      },
    ],
  },
  {
    number: "17",
    title: "Amendments to the Policy",
    paragraphs: [
      {
        id: "17.1",
        text: "The Operator may make changes and additions to this Policy at any time, including when there are changes in law, business processes, the composition of services, data processing methods or the structure of the Platform.",
      },
      {
        id: "17.2",
        text: "A new version of the Policy takes effect upon its publication on the Platform, unless a different date is expressly stated in the new version. If the changes affect processing that requires separate consent of the User, the Operator will request such consent before the relevant processing begins.",
      },
      {
        id: "17.3",
        text: "The current version of the Policy is permanently available on the Platform at: https://trendly.uz/privacy-policy.",
      },
    ],
  },
];

const APPENDIX_ROWS: PolicyAppendixRow[] = [
  {
    category: "Phone, e-mail, login, account identifiers",
    purpose: "Registration, sign-in, action confirmation, service notifications",
    legalBasis: "Consent; contract; security",
    retention: "Term of the account and mandatory retention periods",
    recipients: "SMS/e-mail providers, hosting, CRM/helpdesk",
  },
  {
    category: "User / Influencer profile data",
    purpose: "Profile creation, participation in Campaigns, matching and communication",
    legalBasis: "Consent; contract; Campaign terms",
    retention: "Term of the account and the dispute resolution period",
    recipients: "Brands, Agencies, technical providers within functionality",
  },
  {
    category: "Brand, Agency and representative data",
    purpose:
      "Registration of the legal entity/representative, conclusion and performance of contracts, communication",
    legalBasis: "Contract; law; legitimate interests",
    retention: "Term of the contract and mandatory record-keeping periods",
    recipients: "Accounting/legal consultants, CRM, payment providers",
  },
  {
    category: "Campaign, application, materials and report data",
    purpose:
      "Posting, acceptance, performance and completion of Campaigns, completion confirmation, reporting",
    legalBasis: "Contract; Campaign terms; legitimate interests",
    retention: "Campaign term, claim period and mandatory record-keeping period",
    recipients: "Brands, Influencers, Agencies, moderation, technical support",
  },
  {
    category: "Payment and settlement data",
    purpose: "Payouts, refunds, mutual settlements, accounting and tax records",
    legalBasis: "Contract; statutory obligation",
    retention: "Mandatory accounting, tax and contractual retention periods",
    recipients: "Banks, payment providers, accounting consultants",
  },
  {
    category: "Verification documents and data",
    purpose: "Identification, KYC/AML, tax requirements, verification of authority and integrity",
    legalBasis: "Law; contract; consent where necessary",
    retention: "Periods required for verification and mandatory retention",
    recipients: "Payment/KYC providers, legal consultants, government bodies upon lawful request",
  },
  {
    category: "IP, cookies, user agent, device ID, logs",
    purpose: "Security, anti-fraud, authorisation, diagnostics, analytics",
    legalBasis: "Legitimate interests; contract; consent for non-essential cookies",
    retention: "A limited period determined by security and analytics",
    recipients: "Hosting, anti-fraud, analytics, technical support",
  },
  {
    category: "Correspondence, inquiries, complaints, disputes",
    purpose: "Support, complaint handling, dispute resolution, protection of rights",
    legalBasis: "Contract; legitimate interests; law",
    retention: "Inquiry handling period and the period of possible claims",
    recipients: "Helpdesk/CRM, legal consultants, parties to the dispute as necessary",
  },
  {
    category: "Marketing preferences and mailings",
    purpose: "News, offers, marketing communications",
    legalBasis: "Consent; right to opt out",
    retention: "Until consent is withdrawn or unsubscription",
    recipients: "E-mail/SMS providers, CRM",
  },
  {
    category: "Anonymised statistical data",
    purpose: "Analytics, product improvement, reports, research",
    legalBasis: "Legitimate interests; no identification of the subject after anonymisation",
    retention: "No time limit if the data does not allow identifying the subject",
    recipients: "Analytics services, internal teams, partners in anonymised form",
  },
];

export const EN_POLICY: PolicyContent = {
  meta: META,
  ui: UI,
  sections: SECTIONS,
  appendixRows: APPENDIX_ROWS,
};
