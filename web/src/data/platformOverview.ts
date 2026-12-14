/* Data for the Platform Overview page's layer diagram: the columns (left → right, the way a request
   travels), the colour-coded groups inside them, every component, and who talks to whom.
   Originally moved from the standalone igot-architecture-overview.html; `details` facts are grounded in
   sunbird-cb-uiproxy, sunbird-devops (nginx-public-ingress, kong-api, helm charts), the four portal repos
   and the docs under docs/platform, docs/learning-hub and docs/data-pipeline. */

export type GroupId = 'clients' | 'gateway' | 'igot' | 'knowlg' | 'lern' | 'live' | 'msg' | 'ana' | 'ext';

export interface Column { id: string; n: string; name: string; tag: string; groups: GroupId[] }
export interface Group { name: string; sub?: string; color: string; soft: string; blurb: string }
/** One labelled fact on a component's detail card: k = short label, v = one or two plain sentences. */
export interface Detail { k: string; v: string }
export interface Node { id: string; layer: GroupId; label: string; sub?: string; owns: string; repo?: string; b?: boolean; details?: Detail[] }

export const COLUMNS: Column[] = [
  {id:'clients',  n:'1', name:'Web portals & mobile', tag:'people',           groups:['clients']},
  {id:'gateway',  n:'2', name:'Proxies & gateways',   tag:'two entry points', groups:['gateway']},
  {id:'services', n:'3', name:'Services',             tag:'iGOT + Sunbird Knowlg + Lern', groups:['igot','knowlg','lern']},
  {id:'data',     n:'4', name:'Data & messaging',     tag:'stores · events',   groups:['live','msg','ana']},
  {id:'ext',      n:'→', name:'External systems',     tag:'outside the boundary', groups:['ext']}
];
export const GROUPS: Record<GroupId, Group> = {
  clients:{name:'Web portals & mobile', color:'#EF951E', soft:'#FDF1E0', blurb:'The screens people actually use: civil servants (learners), MDO admins (MDO = ministry, department or organisation), SPV super-admins (SPV = the Special Purpose Vehicle, Karmayogi Bharat, which runs the platform) and content creators. Four web portals and the mobile app. Nothing here talks to a service directly: every call goes through the gateway layer.'},
  gateway:{name:'Proxies & gateways', color:'#4E5562', soft:'#F0F1F4', blurb:'All traffic arrives at one Nginx edge (each portal has its own sub-domain, but all share the same rules). Nginx sends browser calls under /apis to the UI Proxy, which holds the user\'s login session and swaps it for a Keycloak token, and calls under /api to Kong, the API gateway that maps public URLs to internal services and checks API credentials. The UI Proxy forwards most of its traffic to Kong, but a few route families go straight to services. Keycloak is the single login / identity provider.'},
  igot:{name:'iGOT services', sub:'Karmayogi Bharat', color:'#1B4CA1', soft:'#E8EEF9', blurb:'Everything that makes iGOT iGOT rather than a generic Sunbird deployment: registration and approvals, organisation hierarchy, competencies, karma points, communities, the partner marketplace, notifications, the nightly analytics pipeline and the AI assistants. Built beside the Sunbird core, calling into it where needed.'},
  knowlg:{name:'Sunbird Knowlg', sub:'knowledge building block · KB-iGOT fork', color:'#0F7A5E', soft:'#E6F4EF', blurb:'Sunbird\'s knowledge building block (knowlg.sunbird.org): content and its lifecycle, composite search (one search across all content types), taxonomy / framework (the category and term lists content is tagged with), DIAL (QR codes that link printed material to content), players and editors, and the Flink stream-processing jobs that publish and index. Forked into KB-iGOT and kept close to upstream, with iGOT-specific changes (for example the v5 extended search).'},
  lern:{name:'Sunbird Lern', sub:'learning building block · KB-iGOT fork', color:'#B45309', soft:'#FDF3E7', blurb:'Sunbird\'s learning building block (lern.sunbird.org): user and organisation management, course batches, enrolments and progress, certificates, notifications. Forked into KB-iGOT and kept close to upstream, with iGOT-specific changes.'},
  live:{name:'Live stores', color:'#5B6472', soft:'#EEF0F4', blurb:'Polyglot persistence, meaning several different databases, each picked for one job: Cassandra for high-volume records, Elasticsearch for search, Postgres for relational data, Redis for caching, Neo4j for the content graph and GCS for files.'},
  msg:{name:'Messaging', color:'#7B3FA0', soft:'#F3ECF8', blurb:'The Kafka backbone (Kafka is a durable message log): services publish events such as "enrolment completed" and other services react to them, instead of calling each other directly.'},
  ana:{name:'Analytics stores', color:'#0E7490', soft:'#E6F4F7', blurb:'Written nightly by cb-core-data (the batch analytics pipeline) and read by BI (business-intelligence) dashboards such as Looker.'},
  ext:{name:'External systems', color:'#C8933A', soft:'#FDF1E0', blurb:'Systems outside the platform boundary that iGOT integrates with.'}
};
export const COLBLURB: Partial<Record<string, string>> = {
  services:'Behind Kong three service families sit side by side: iGOT services (Karmayogi Bharat) and the two Sunbird building blocks, Knowlg (content, search, taxonomy) and Lern (users, orgs, courses, certificates). Kong routes to any of them directly. iGOT services call into the Sunbird blocks where they need core behaviour; the Sunbird blocks themselves run from KB-iGOT forks of the Sunbird repos, kept close to upstream with targeted customisations.',
  data:'Three kinds of state: the live stores the services read and write, the Kafka backbone that carries their events, and the analytics stores filled nightly by cb-core-data and read by BI (business-intelligence) tools.'
};

export const NODES: Node[] = [
  {id:'portal', layer:'clients', label:'Learner web', sub:'sunbird-cb-portal', owns:'Learner-facing web portal', repo:'sunbird-cb-portal', details:[
    {k:'What it is', v:'The Angular web app civil servants use to search, enrol, learn, earn certificates and karma points, and join discussions. It is responsive, so it also serves as the mobile-browser site (the "M-site").'},
    {k:'Traffic path', v:'Once a user is logged in, almost every call goes to /apis/proxies/v8, /apis/protected/v8 or /apis/public/v8, so Nginx sends it to the UI Proxy, which then calls Kong or a service. The public pages that run before login (self sign-up, OTP, registration-link pages) call /api directly, so those requests go straight from Nginx to Kong.'},
    {k:'Auth', v:'Login is a Keycloak browser login. The browser only keeps a session cookie; the UI Proxy keeps the Keycloak token on the server and attaches it to each forwarded call.'},
    {k:'Search', v:'It is one of only two clients (with the mobile app) that run a query through nlp-search, which pulls out keywords with an AI model before searching. The MDO, SPV and creation portals search on the raw typed text.'},
    {k:'Scaling / runtime', v:'Built into the ui-static image and served by Node (npm run serve:prod). Nginx sends the learner portal\'s own sub-domain to it.'}
  ]},
  {id:'mobile', layer:'clients', label:'Mobile app', sub:'igot_karmayogi_mobile', owns:'Learner mobile app (Android / iOS)', repo:'igot_karmayogi_mobile', details:[
    {k:'Platforms', v:'A native app for Android and iOS, built with Flutter (one codebase for both). The feature SRS targets Android 8.0 (API level 26) or later and iOS 15 or later.'},
    {k:'Traffic path', v:'According to the feature docs (User Onboarding and Karma Points API pages), the app calls {host}/api/…, which Nginx sends straight to Kong. The UI Proxy is not in this path, so there is no browser session cookie and the app sends its own tokens.'},
    {k:'Auth', v:'Nginx passes the app\'s Authorization header on to Kong, and almost every Kong route requires a JWT (a signed API credential), so the app must carry a Kong credential as well as the user\'s Keycloak token. Which Keycloak client and Kong consumer it uses is not confirmed in this doc set.'},
    {k:'Talks to', v:'The same back-end services as the learner web portal, through Kong: course enrolment and unenrolment, progress, karma points and insights, learning pathways, and nlp-search for search.'},
    {k:'Notifications', v:'Push notifications and deep-linked campaigns are sent through Netcore, an external engagement platform, according to the feature docs.'},
    {k:'Caveat', v:'Not verified against the mobile source, which is not in this workspace. One doc (Search APIs) lists the app\'s search endpoints under /apis/proxies/v8, which contradicts the /api-to-Kong path above. sunbird-devops does contain stock Sunbird mobile Kong consumers, Android Keycloak clients and a /auth/v1/refresh/token route, but they are upstream defaults and are not confirmed to be what this app uses.'}
  ]},
  {id:'orgportal', layer:'clients', label:'MDO admin', sub:'sunbird-cb-orgportal', owns:'Department (MDO) admin portal', repo:'sunbird-cb-orgportal', details:[
    {k:'Who uses it', v:'Admins of an MDO (ministry, department or organisation) and its CBP (capacity-building) admins: they manage users, bulk registration, training plans (CB plans), communities and reports for their own organisation.'},
    {k:'Traffic path', v:'Every call goes through the UI Proxy under /apis (proxies, protected, public, authApi). No direct /api-to-Kong calls were found in the repo.'},
    {k:'Auth', v:'Keycloak browser session held by the UI Proxy. The proxy\'s allow-list checks the session\'s roles for each URL; for some routes it also checks that an MDO admin is acting only on their own user ID.'},
    {k:'Uploads', v:'Bulk files (user CSVs, hierarchy uploads, competency-designation mappings and similar) are posted to dedicated UI Proxy upload routes, which forward them on.'},
    {k:'Scaling / runtime', v:'Built into the ui-mdo-igot image and served on the MDO portal\'s own sub-domain.'}
  ]},
  {id:'adminportal', layer:'clients', label:'SPV / super admin', sub:'sunbird-cb-adminportal', owns:'SPV super-admin portal', repo:'sunbird-cb-adminportal', details:[
    {k:'Who uses it', v:'SPV super-admins (SPV = the Special Purpose Vehicle, Karmayogi Bharat): they create organisations and their first administrators, issue registration links, handle onboarding requests and approve marketplace partners.'},
    {k:'Traffic path', v:'Through the UI Proxy under /apis. One user-groups constant in users.service.ts points at /api, which would go straight to Kong; everything else uses /apis.'},
    {k:'Auth', v:'Keycloak browser session held by the UI Proxy; the proxy\'s allow-list checks the SPV roles on each URL.'},
    {k:'Scaling / runtime', v:'Built into the ui-spv-igot image and served on the SPV portal\'s own sub-domain.'}
  ]},
  {id:'creation', layer:'clients', label:'Creation portal', sub:'sunbird-cb-creationportal', owns:'Content authoring and review portal', repo:'sunbird-cb-creationportal', details:[
    {k:'Who uses it', v:'Content creators, reviewers and publishers, who move content through Draft → Review → Live.'},
    {k:'Traffic path', v:'Through the UI Proxy under /apis, including the authoring routes (/apis/authApi, /apis/authContent). Some authoring calls skip Kong: the proxy sends /action/* to knowledge-mw-service and the authoring routes straight to the content service.'},
    {k:'Editors', v:'The Sunbird content, collection and generic editors and their plugins are static files that Nginx serves from a storage bucket, not from the portal container.'},
    {k:'Tagging', v:'Suggests competency tags while you author by searching the competency taxonomy (competency/v4/search). It does not use nlp-search.'},
    {k:'Scaling / runtime', v:'Built into the ui-cbp-igot image and served on the creation portal\'s own sub-domain.'}
  ]},

  {id:'nginx', layer:'gateway', label:'Nginx', sub:'edge', owns:'TLS termination; splits /apis → UI Proxy and /api → Kong', details:[
    {k:'What it does', v:'The public edge. It terminates HTTPS and picks a backend by URL prefix: /apis goes to the UI Proxy, /api goes to Kong (both with the prefix stripped), /auth goes to Keycloak, and everything else goes to that sub-domain\'s portal app.'},
    {k:'Sub-domains', v:'The learner, MDO, SPV and creation portals each have their own server block, and each repeats the same /api and /apis rules.'},
    {k:'Caching', v:'Hot public reads such as content read, composite search, framework read and ratings summaries are cached at the edge (Nginx proxy_cache), so repeated requests never reach Kong.'},
    {k:'Security', v:'It redirects public requests for Keycloak\'s master realm and admin console away. For /api it passes on only the caller\'s Authorization header, so the client has to bring its own credential.'},
    {k:'Scaling / runtime', v:'The nginx-public-ingress Helm chart, deployed as a Kubernetes DaemonSet (one copy per node) on ports 80 and 443.'}
  ]},
  {id:'uiproxy', layer:'gateway', label:'UI Proxy', sub:'sunbird-cb-uiproxy · /apis', owns:'Browser session, Keycloak token exchange, allow-listed /apis routes. Most requests are forwarded to Kong; a few routes (competency, FRAC) go straight to iGOT services', repo:'sunbird-cb-uiproxy', details:[
    {k:'What it is', v:'A Node.js / Express server that sits between the browser and the back end, so the web portals never hold API keys or raw tokens.'},
    {k:'Session', v:'Login uses Keycloak through keycloak-connect (public client "portal"). The session is stored in Cassandra (the "sessions" table in the "portal" keyspace) and the browser only holds the session cookie.'},
    {k:'Token swap', v:'Before forwarding a call it sets Authorization to the platform API key (which Kong checks) and adds x-authenticated-user-token (the user\'s Keycloak token) plus user ID, org, roles and channel headers, which the services read.'},
    {k:'Route families', v:'/public/v8 needs no login; /protected/v8 and /proxies/v8 need a Keycloak session. A role-based allow-list (whitelistApis.ts) is switched on in deployed environments.'},
    {k:'Bypasses Kong', v:'In the cluster it calls Kong directly on its internal address, not back through Nginx. Several families skip Kong entirely: many /protected/v8 routes go straight to sunbird-cb-ext, FRAC routes go to the FRAC service, /proxies/v8/action/* goes to knowledge-mw-service, and authoring routes go to the content and search services.'},
    {k:'Scaling / runtime', v:'The ui-proxies Helm chart on port 3003. It defaults to one replica, and each environment can raise that.'}
  ]},
  {id:'kong', layer:'gateway', label:'Kong API gateway', sub:'/api', owns:'Public URI → internal service map (sunbird-devops › kong-api), JWT / CORS / ACL plugins. Routes to iGOT, Knowlg and Lern services alike', repo:'sunbird-devops', details:[
    {k:'Route map', v:'About 1,376 route entries in sunbird-devops › ansible/roles/kong-api/defaults/main.yml, each mapping a public URI to an internal upstream URL. The biggest targets are sunbird-cb-ext, the Lern user service, the mentoring service and the content service.'},
    {k:'Auth', v:'About 1,311 routes use the jwt plugin, which checks the API-consumer credential in the Authorization header, not the end user. The user\'s Keycloak token travels separately in x-authenticated-user-token, and each service checks it and the user\'s roles itself.'},
    {k:'Other plugins', v:'ACL (which consumer groups may call a route), rate limiting per credential, request-size limits, CORS and statsd metrics.'},
    {k:'Public routes', v:'A few routes, such as self-registration (user/registration/v1/register), have no jwt plugin, so the pre-login sign-up pages can call them.'},
    {k:'Callers', v:'The UI Proxy (in-cluster, for web portals) and anything calling /api through Nginx: public portal pages and, according to the docs, the mobile app.'},
    {k:'Scaling / runtime', v:'The Kong image, deployed by the apimanager Helm chart on port 8000.'}
  ]},
  {id:'keycloak', layer:'gateway', label:'Keycloak', sub:'identity · SSO', owns:'Identity, login theme, realms, SSO clients (incl. marketplace partner SSO)', repo:'sunbird-devops', details:[
    {k:'What it does', v:'The one login and identity provider (IdP) for every portal: it shows the login page, checks passwords or OTPs (one-time passwords), and issues the tokens the services trust.'},
    {k:'Traffic path', v:'Browsers reach it at /auth on the same edge. Nginx blocks the master realm and admin console from the public.'},
    {k:'Government SSO', v:'Sign-in with Parichay (the government\'s single sign-on), Google, NTPC and Oil India is handled by UI Proxy routes, which then create or link the matching platform user.'},
    {k:'Partner SSO', v:'For the marketplace, Keycloak also acts as a SAML 2.0 identity provider, so learners can sign in to partner learning platforms without a second password.'},
    {k:'Customisation', v:'The login theme and a custom SMS provider for OTP live in the sunbird-auth repo; realms and clients are provisioned by sunbird-devops.'},
    {k:'Stores', v:'User profiles themselves are owned by Lern\'s sunbird-lms-service; Keycloak holds the login identity.'}
  ]},

  {id:'cbext', layer:'igot', label:'sunbird-cb-ext', sub:'registration · org · profile · karma', owns:'Registration orchestration, custom links, org creation/hierarchy, profile, karma points, competency-designation mapping, search-by directory', repo:'sunbird-cb-ext', details:[
    {k:'Role', v:'The main iGOT orchestration service. It coordinates multi-step flows such as registration, bulk user upload, org hierarchy, training plans (CB plans), karma points and the karma-coin wallet, and leaderboards.'},
    {k:'Traffic path', v:'Reached through Kong (it is the largest single target in the route map, about 190 routes) and also directly from the UI Proxy for many /protected/v8 routes.'},
    {k:'Talks to', v:'Calls Lern\'s sunbird-lms-service to actually create users and orgs, and the knowledge platform for content. It publishes events such as karma-points events to Kafka.'},
    {k:'Stores', v:'Cassandra (karma points, CB plans, enrolment lookups), Postgres (org hierarchy, system settings), Redis caches and Elasticsearch directory indexes.'},
    {k:'Scaling / runtime', v:'Deployed as sb-cb-ext-service on port 7001.'}
  ]},
  {id:'cbcourse', layer:'igot', label:'cb-ext-course-service', sub:'course extensions', owns:'Karmayogi-specific course / enrolment extensions', repo:'cb-ext-course-service', details:[
    {k:'Role', v:'Adds iGOT behaviour around courses: learner competency records, an extended content read (for example the blended-program counters) and access control for moderated content.'},
    {k:'Talks to', v:'Works alongside Lern\'s sunbird-course-service. It emits competency events to Kafka, which the user-competency-updater Flink jobs pick up.'},
    {k:'Stores', v:'Cassandra and Redis.'},
    {k:'Scaling / runtime', v:'Reached through Kong (about 28 routes); deployed on port 7005.'}
  ]},
  {id:'workflow', layer:'igot', label:'sunbird-cb-workflow', sub:'approvals', owns:'Approval workflows: user registration, domain, organisation, position, blended-program enrolment', repo:'sunbird-cb-workflow', details:[
    {k:'Role', v:'Runs approval steps: a request is created, moves through states, and is approved or rejected by an MDO admin or a program coordinator (PC). Blended programs can need one or two approval steps.'},
    {k:'Example', v:'A blended-program seat request is POST workflow/blendedprogram/enrol. It waits in SEND_FOR_MDO_APPROVAL or SEND_FOR_PC_APPROVAL, and once approved the learner is enrolled in Lern.'},
    {k:'Stores', v:'Postgres (the wf_status table) for workflow state; Kafka carries the transitions to consumers.'},
    {k:'Scaling / runtime', v:'Deployed as workflow-handler-service on port 5099; about 51 Kong routes.'}
  ]},
  {id:'frac', layer:'igot', label:'frac-backend', sub:'competency taxonomy', owns:'FRAC competency taxonomy (parallel to the knowledge-platform framework)', repo:'frac-backend', details:[
    {k:'What FRAC is', v:'FRAC is the Framework of Roles, Activities and Competencies: Mission Karmayogi\'s model of what each government role does and which competencies it needs.'},
    {k:'Role', v:'Create, read, update and delete for competencies, roles, activities and positions, with level-1 and level-2 review. A separate dictionary view reads from Elasticsearch.'},
    {k:'Traffic path', v:'The UI Proxy calls it directly for /protected/v8/frac and /protected/v8/competency (not through Kong). Kong\'s competency/v4 read and search routes (used by /proxies/v8/competency/*) point at fracentity-service instead.'},
    {k:'Stores', v:'The service inventory in this doc set does not state its main database; this diagram\'s Postgres link is not confirmed.'}
  ]},
  {id:'disc', layer:'igot', label:'Discussion & community', sub:'cb-discussion · cb-community · cb-comment', owns:'cb-discussion-service, cb-community-service, cb-comment-service, meta-update consumers; language detection & profanity via ML sidecar', repo:'cb-discussion-service', details:[
    {k:'Split of work', v:'cb-community-service owns communities, their categories and membership (mostly managed from the MDO portal). cb-discussion-service runs the posts, answers and replies (a strict three-level tree). cb-comment-service handles comments.'},
    {k:'Background work', v:'discussion-metaupdate-service is a Kafka worker that keeps community counters and metadata up to date.'},
    {k:'Moderation', v:'Profanity is checked asynchronously and flagged posts are soft-hidden. A post is auto-suspended once 5 users report it, and creating posts and likes is rate-limited.'},
    {k:'Stores', v:'Cassandra, Elasticsearch, Redis and blob storage.'}
  ]},
  {id:'market', layer:'igot', label:'Marketplace', sub:'cb-pores · cios-content · external-enrollment', owns:'cb-pores-service (partner master), cios-content-service (catalog ETL, partner sync), cb_external_enrollment_service (enrolment, licence limits)', repo:'cb-pores-service', details:[
    {k:'Split of work', v:'cb-pores-service handles partner self-registration and SPV approval. cios-content-service handles the external course catalogue and partner progress sync. cb_external_enrollment_service (deployed as cb-enrollment-service) handles enrolment and licence (seat) limits.'},
    {k:'Partner flow', v:'A partner registers on a public page, an SPV admin approves it, and its catalogue is loaded by API or Excel upload. Learners then enrol and sign in to the partner through Keycloak SSO.'},
    {k:'Progress sync', v:'Partner progress comes back through standard LTI (Learning Tools Interoperability) grade calls or batch files. cios-content-service turns them into Kafka events.'},
    {k:'Stores', v:'Postgres (partner records), Elasticsearch (catalogue), Cassandra, Redis (seat counters) and GCS (logos, contracts, Excel files).'}
  ]},
  {id:'notif', layer:'igot', label:'notification-service', sub:'+ wrapper', owns:'Email / notification dispatch, with cb-notification-wrapper-service in front', repo:'notification-service', details:[
    {k:'Two services', v:'cb-notification-service (iGOT) delivers in-app notifications only. Sunbird\'s notification-service supports email, SMS, device push and feed. cb-notification-wrapper-service sits in front as the entry point for creating notifications.'},
    {k:'Traffic path', v:'Kong has separate routes to each of the three. Other services also reach them over Kafka topics.'},
    {k:'Stores', v:'Cassandra holds the in-app notification records.'},
    {k:'Caveat', v:'Some built Kafka consumers in cb-notification-service (peer-validation status) have no producer that this doc set could find.'}
  ]},
  {id:'ai', layer:'igot', label:'AI services', sub:'nlp-search · ai-assessment · profanity', owns:'nlp-search keyword extraction, ai-assessment-service, AI CBP authoring, profanity model — opt-in per client', repo:'nlp-search', details:[
    {k:'nlp-search', v:'A Python (FastAPI) service that uses a Gemini model to pull the key search term out of a learner\'s free text, with a 400-character cap. Only the learner web portal and the mobile app call it.'},
    {k:'ai-assessment-service', v:'Generates questions from course material. It stores uploads in MinIO (S3-compatible storage), records jobs in Postgres and calls Gemini; the UI Proxy has a dedicated multipart route for it.'},
    {k:'Others', v:'AI CBP (course) authoring (cbp-ai-service), profanity detection used by discussions, and other assistants deployed from sunbird-devops.'},
    {k:'Caveat', v:'nlp-search has no Kubernetes liveness or readiness probes, and its Helm autoscaling block has no matching template, so it currently has no effect.'}
  ]},
  {id:'coredata', layer:'igot', label:'cb-core-data', sub:'nightly Spark · DuckDB', owns:'Nightly Spark / DuckDB stages: extract → pre-join → ~47 reports, warehouse, cache, karma, leaderboards', repo:'cb-core-data', details:[
    {k:'What it is', v:'A batch pipeline in PySpark, with DuckDB (an in-process SQL engine) for the heaviest joins. It runs once a night; it is not a live service.'},
    {k:'Stages', v:'Stage 0 snapshots about 29 sources to Parquet files, Stage 1 pre-joins them into about 27 computed tables, and Stage 2 runs roughly 46–47 independent jobs, each producing one report, warehouse table, cache entry or event.'},
    {k:'Reads', v:'Cassandra, Elasticsearch, the app Postgres, Redis, MongoDB (survey report config) and Druid (telemetry).'},
    {k:'Writes', v:'Per-organisation CSV reports (zipped with a password and uploaded to GCS), the 12-table Postgres warehouse, BigQuery, more than 50 Redis dashboard keys, and karma and leaderboard rows in Cassandra.'},
    {k:'Scheduling', v:'Not in the repo. Config points to an external Airflow instance, and which warehouse loader is scheduled in production is not confirmed.'}
  ]},

  {id:'kp', layer:'knowlg', label:'knowledge-platform', sub:'content · search · taxonomy', owns:'content-service (Draft → Review → Live), search-service (composite search over Elasticsearch), taxonomy / framework API', repo:'knowledge-platform', details:[
    {k:'Three services', v:'content-service (create, edit, review and publish content), search-service (composite search over Elasticsearch) and taxonomy-service (frameworks, categories and terms). Each runs on port 9000 inside the cluster.'},
    {k:'iGOT changes', v:'This is a KB-iGOT fork. For example, ExtendedSearchController.searchV5 in search-service serves /composite/v5/search, the search the portals use.'},
    {k:'Traffic path', v:'Reached through Kong (for example composite/v5/search → search-service /v5/search). The UI Proxy also calls content-service directly for some private content routes.'},
    {k:'Stores', v:'Neo4j (content graph and hierarchy), Elasticsearch (the compositesearch index), Cassandra and Redis. Publishing hands off to Flink jobs over Kafka.'}
  ]},
  {id:'kmw', layer:'knowlg', label:'knowledge-mw-service', sub:'legacy middleware relay', owns:'Node middleware in front of the knowledge platform: relays the legacy v1 composite search and content proxies to the current services (knowledge-mw-service:5000 in the Kong route map)', repo:'knowledge-mw-service', details:[
    {k:'What it is', v:'An older Node.js middleware from Sunbird that relays legacy v1 endpoints to the current knowledge-platform services.'},
    {k:'Traffic path', v:'About 71 Kong routes point at it. The UI Proxy also sends /proxies/v8/action/* (authoring actions), content retire and content copy straight to it, without going through Kong.'},
    {k:'Scaling / runtime', v:'The knowledgemw Helm chart on port 5000.'}
  ]},
  {id:'lms', layer:'lern', label:'sunbird-lms-service', sub:'users · orgs · roles · OTP', owns:'Lern user-org service: user accounts, organisations, roles, OTP, SSO user creation', repo:'sunbird-lms-service', details:[
    {k:'Role', v:'The system of record for users and organisations: accounts, profiles, roles, OTPs (one-time passwords) and bulk upload. SSO first logins create the user here.'},
    {k:'Traffic path', v:'Kong\'s route map sends about 140 routes to it (as learner-service on port 9000). iGOT\'s sunbird-cb-ext calls it to create users during registration.'},
    {k:'Stores', v:'Cassandra for records and Elasticsearch for the user and org directory search. It publishes events such as new-org and first-login to Kafka.'}
  ]},
  {id:'course', layer:'lern', label:'sunbird-course-service', sub:'batches · enrolments · progress', owns:'Lern course service: batches, enrolments, content-state progress, external-course enrolment path', repo:'sunbird-course-service', details:[
    {k:'Role', v:'Course batches, enrolment and unenrolment, and per-content progress (content state read and update). Course completion events lead to certificates and karma points.'},
    {k:'Traffic path', v:'Kong routes it as lms-service on port 9000. The UI Proxy forwards progress calls (content-progres) to the Kong course endpoints.'},
    {k:'Stores', v:'Cassandra (user_enrolments_v2, batch lookups) and Redis. Completion and enrolment events go to Kafka.'}
  ]},
  {id:'kpjobs', layer:'knowlg', label:'knowledge-platform-jobs', sub:'Flink: indexer · publish', owns:'Knowlg Flink jobs: search indexer, content publish pipeline', repo:'knowledge-platform-jobs', details:[
    {k:'What it is', v:'Apache Flink jobs (Flink processes Kafka event streams continuously) that do the heavy work after a request has returned.'},
    {k:'Jobs', v:'Content publish, the search indexer (which writes to Elasticsearch), graph event handling, certificate jobs and iGOT-added jobs: karma-points persist and the user-competency-updater.'},
    {k:'Failure handling', v:'Only the search-indexer path has a dead-letter topic (*.learning.events.failed) for events it cannot process.'}
  ]},
  {id:'assess', layer:'knowlg', label:'assessment-service', sub:'Sunbird inQuiry · contracts only', owns:'Assessment shell, questions, save/submit, result. Upstream this is Sunbird\'s inQuiry building block; shown with Knowlg here — contracts only', b:true, details:[
    {k:'What it is', v:'Sunbird\'s inQuiry building block: question sets, questions, attempts and results.'},
    {k:'Traffic path', v:'About 20 Kong routes. The UI Proxy forwards /action/questionset/v1/* and /action/question/v1/* to Kong.'},
    {k:'Scaling / runtime', v:'The assessment Helm chart (port 9003 mapped to 9000).'},
    {k:'Caveat', v:'Its source is not traced in this doc set; it is documented from client contracts and Kong routes only.'}
  ]},
  {id:'cert', layer:'lern', label:'certificates / registry', sub:'contracts only', owns:'Lern certificate generation on completion events — contracts and Kafka topics only', b:true, details:[
    {k:'Role', v:'Issues certificates when a course or event is completed.'},
    {k:'Trigger', v:'Kafka topics such as event-cert-generator and user_issue_certificate_for_event.'},
    {k:'Deployment', v:'sunbird-devops deploys Lern cert-service and cert-registry and the Sunbird RC (registry and credentials) registry and certificate-signing charts.'},
    {k:'Caveat', v:'Documented from contracts, topics and Helm charts only; the certificate source repos are not traced.'}
  ]},

  {id:'cassandra', layer:'live', label:'Cassandra', sub:'transactional', owns:'Transactional state: users, orgs, batches, enrolments, progress, karma, leaderboards', details:[
    {k:'What it is', v:'A distributed database built for many fast writes and lookups by key. It is the main record store for most services.'},
    {k:'Holds', v:'Users and orgs (Lern), enrolments and progress (user_enrolments_v2), CB plans, karma points and summaries, leaderboards, in-app notifications and discussion data.'},
    {k:'Also', v:'The UI Proxy stores web login sessions here (the "portal" keyspace).'},
    {k:'Readers', v:'cb-core-data reads it in bulk each night as its biggest source.'}
  ]},
  {id:'es', layer:'live', label:'Elasticsearch', sub:'search · directory', owns:'Search and directory indexes: compositesearch (content), user/org directory, marketplace catalog', details:[
    {k:'What it is', v:'A search engine: it powers free-text search, filters and facets.'},
    {k:'Indexes', v:'compositesearch (all content), the user and org directory, marketplace partner and catalogue aliases, and forms.'},
    {k:'Written by', v:'The Flink search-indexer keeps compositesearch in step with published content; services write their own directory indexes.'},
    {k:'Access control', v:'Moderated content is restricted inside the search engine by organisation, not only in the UI.'}
  ]},
  {id:'postgres', layer:'live', label:'Postgres', sub:'workflow · marketplace', owns:'Relational data: workflow, FRAC taxonomy, marketplace partner records, config', details:[
    {k:'What it is', v:'A relational (SQL) database for data that needs joins and transactions.'},
    {k:'Holds', v:'Workflow state (wingspan.wf_status), system settings, org hierarchy (org_hierarchy_v4), learner stats, and marketplace partner and content records.'},
    {k:'Note', v:'The analytics warehouse is also Postgres, but it is a separate logical database. It is shown under Analytics stores.'}
  ]},
  {id:'redis', layer:'live', label:'Redis', sub:'cache · counters', owns:'Cache, counters, live-dashboard keys, enrolment limit counters', details:[
    {k:'What it is', v:'An in-memory key-value store, used where speed matters more than durability.'},
    {k:'Holds', v:'Service caches, per-user event enrolments, marketplace seat counters, leaderboards (1-hour expiry) and more than 50 live-dashboard keys.'},
    {k:'Dashboards', v:'The "real-time" admin and learner dashboards read Redis keys that cb-core-data writes once a night, so they are not truly live.'}
  ]},
  {id:'neo4j', layer:'live', label:'Neo4j', sub:'content graph', owns:'Content and framework graph behind knowledge-platform', details:[
    {k:'What it is', v:'A graph database: it stores items and the links between them.'},
    {k:'Holds', v:'Content and its hierarchy (course → module → resource), framework terms, and Event / EventSet nodes.'},
    {k:'Written by', v:'content-service, plus Flink graph jobs that consume *.learning.graph.events.'}
  ]},
  {id:'mongo', layer:'live', label:'MongoDB', sub:'owner not traced', owns:'Read as a Stage-2 source by cb-core-data; the writing owner is not traced in this doc set', b:true, details:[
    {k:'Readers', v:'Only cb-core-data\'s survey report jobs, which read the report-config and solutions collections.'},
    {k:'Owner', v:'The writing service is not confirmed in this doc set. The collection names and the "ml-report" output folder point to Sunbird\'s ML (Manage Learn) survey stack, which sunbird-devops deploys.'},
    {k:'Caveat', v:'Treat as unverified until the deployment inventory names the writer.'}
  ]},
  {id:'gcs', layer:'live', label:'GCS', sub:'content · exports', owns:'Content assets, bulk-upload files, password-protected report exports', details:[
    {k:'What it is', v:'Google Cloud Storage, the platform\'s file store.'},
    {k:'Holds', v:'Content assets, editor bundles (served by Nginx), bulk-upload CSVs and result files, org logos and QR codes, and marketplace contracts and Excel files.'},
    {k:'Reports', v:'cb-core-data uploads zipped, password-protected per-organisation report exports here.'}
  ]},
  {id:'kafka', layer:'msg', label:'Kafka', sub:'event backbone', owns:'Event backbone: enrolment, completion, registration, karma, publish, telemetry topics', details:[
    {k:'What it is', v:'A durable message log. A producer writes an event once and any number of consumers read it at their own pace.'},
    {k:'Main topics', v:'Content publish (*.learning.job.request), graph events, the unified karma-points event, workflow transitions, competency updates, org hierarchy, notifications and certificates.'},
    {k:'Consumers', v:'Mostly Flink jobs (publish, indexer, karma, competency) and service workers such as the discussion meta-update and notification consumers.'},
    {k:'Caveat', v:'Topic names carry an environment prefix, and partitions and retention are not documented here.'}
  ]},
  {id:'warehouse', layer:'ana', label:'Postgres warehouse', sub:'12 BI tables', owns:'12 core BI tables, full truncate-and-reload every night', details:[
    {k:'Holds', v:'12 core tables, including user_detail, content, user_enrolments, events and events_enrolment, used by the BI dashboards.'},
    {k:'Load style', v:'Fully truncated and reloaded every run, with no incremental updates, so a failed night can leave tables empty or stale.'},
    {k:'Caveat', v:'Two loaders exist (Spark dataWarehouse.py and a DuckDB bash script); which one production schedules is not confirmed. Some newer tables are written as Parquet but not yet loaded.'}
  ]},
  {id:'bigquery', layer:'ana', label:'BigQuery', sub:'mirror', owns:'Mirror of the warehouse for Looker; destructive replace every run', details:[
    {k:'What it is', v:'Google\'s managed analytics database.'},
    {k:'Holds', v:'The same 12 warehouse tables plus org_hierarchy_new (13 in all).'},
    {k:'Load style', v:'bq-scripts.sh stages the files to GCS, drops each table, recreates it and reloads it every run.'}
  ]},
  {id:'druid', layer:'ana', label:'Druid', sub:'telemetry OLAP', owns:'Telemetry OLAP, named as a Stage-2 source; the ingestion path is not traced', b:true, details:[
    {k:'What it is', v:'An OLAP database (built for fast aggregate queries over event data) holding telemetry, the click and play events the apps send.'},
    {k:'Read by', v:'cb-core-data jobs for monthly active users, daily logins, play time, NPS (satisfaction scores) and survey answers, from datasources such as telemetry-events-syncts and sl-survey.'},
    {k:'Caveat', v:'How data gets into Druid is not traced. A code comment says a Kafka stream from cb-core-data feeds one Druid ingest.'}
  ]},

  {id:'x_partner', layer:'ext', label:'Partner LMSs', sub:'Coursera · Cornell · CDAC · Harvard', owns:'Catalog sync and enrolment with partner platforms', details:[
    {k:'What they are', v:'External learning platforms (LMS = learning management system) whose courses appear in the iGOT marketplace.'},
    {k:'Sign-in', v:'Learners reach them through Keycloak acting as a SAML 2.0 identity provider, so the partner never sees an iGOT password.'},
    {k:'Data exchange', v:'Catalogue by API or Excel upload; progress back through LTI grade calls or, for some partners, scheduled batch files.'}
  ]},
  {id:'x_gemini', layer:'ext', label:'Gemini · Vertex AI', sub:'Google AI APIs', owns:'Google AI APIs behind the AI services', details:[
    {k:'Used by', v:'nlp-search (keyword extraction), ai-assessment-service (question generation) and the AI CBP authoring services.'},
    {k:'Credentials', v:'For nlp-search, the Google service-account credentials file is supplied at deploy time and kept out of git and the Docker image.'},
    {k:'Caveat', v:'The exact production model is not confirmed. For nlp-search, the deployed setting\'s name implies a "Pro" model while the code default is gemini-2.0-flash-lite.'}
  ]},
  {id:'x_looker', layer:'ext', label:'Looker / BI', sub:'dashboards', owns:'BI dashboards reading the warehouse and BigQuery', details:[
    {k:'Reads', v:'The Postgres warehouse and its BigQuery mirror.'},
    {k:'Also', v:'According to team notes in the analytics docs, some Looker dashboards (MDO, content, iGOT, AI CBP) read a ClickHouse database that cb-core-data loads last.'},
    {k:'Freshness', v:'At best one day old, because every source is rebuilt by the nightly pipeline.'}
  ]},
  {id:'x_mail', layer:'ext', label:'Email / SMS', sub:'providers · not traced', owns:'Delivery providers behind notification-service — not traced', b:true, details:[
    {k:'Who sends', v:'Sunbird notification-service (email, SMS, push) and Keycloak\'s custom SMS provider for OTPs.'},
    {k:'Campaigns', v:'Marketing push notifications and deep-linked pop-ups go through Netcore, according to the feature docs.'},
    {k:'Caveat', v:'The actual email and SMS gateway vendors are not traced in this doc set.'}
  ]}
];

export const LINKS: [string, string][] = [
  ['kp','neo4j'],['kp','es'],['kp','cassandra'],['kp','redis'],['kp','kafka'],
  ['lms','cassandra'],['lms','es'],['lms','kafka'],
  ['course','cassandra'],['course','redis'],['course','kafka'],
  ['kpjobs','kafka'],['kpjobs','es'],['kpjobs','neo4j'],['cert','kafka'],
  ['cbext','cassandra'],['cbext','es'],['cbext','redis'],['cbext','postgres'],['cbext','kafka'],
  ['cbcourse','cassandra'],['cbcourse','redis'],['cbcourse','kafka'],
  ['workflow','postgres'],['workflow','kafka'],['frac','postgres'],
  ['disc','cassandra'],['disc','es'],['disc','kafka'],
  ['market','postgres'],['market','es'],['market','cassandra'],['market','redis'],['market','gcs'],['market','kafka'],
  ['notif','kafka'],
  ['coredata','cassandra'],['coredata','es'],['coredata','postgres'],['coredata','mongo'],['coredata','druid'],['coredata','redis'],['coredata','gcs'],['coredata','warehouse'],['coredata','bigquery'],
  ['cbext','lms'],['cbext','kp'],['cbcourse','course'],['market','course'],['coredata','kp'],['ai','kp'],
  ['kong','cbext'],['kong','cbcourse'],['kong','workflow'],['kong','frac'],['kong','disc'],['kong','market'],['kong','notif'],['kong','ai'],
  ['kong','kp'],['kong','kmw'],['kmw','kp'],['kong','lms'],['kong','course'],['kong','assess'],
  ['nginx','uiproxy'],['nginx','kong'],['uiproxy','kong'],['uiproxy','keycloak'],['keycloak','lms'],
  ['uiproxy','cbext'],['uiproxy','frac'],['uiproxy','kmw'],
  ['portal','nginx'],['mobile','nginx'],['orgportal','nginx'],['adminportal','nginx'],['creation','nginx'],
  ['portal','keycloak'],['mobile','keycloak'],['orgportal','keycloak'],['adminportal','keycloak'],['creation','keycloak'],
  ['market','x_partner'],['ai','x_gemini'],['warehouse','x_looker'],['bigquery','x_looker'],['notif','x_mail']
];

/** order of the related-component groups in the detail card */
export const GORDER: GroupId[] = ['clients','gateway','igot','knowlg','lern','live','msg','ana','ext'];
