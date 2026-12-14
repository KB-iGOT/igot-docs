# Glossary

Plain-language meanings of the terms used across this documentation. Terms are grouped by topic and sorted alphabetically within each group. Where a term names a component, the [Platform Overview](#/platform-overview) shows where it sits.

## Programme and organisation

| Term | Meaning |
|---|---|
| **Mission Karmayogi** | The Government of India's National Programme for Civil Services Capacity Building (NPCSCB), approved in September 2020. Its aim is to move civil-servant training from *rule-based* to *role-based*: building the competencies each role needs. |
| **Karmayogi Bharat (KB)** | The Special Purpose Vehicle (SPV) set up under Mission Karmayogi to own, run and develop the iGOT Karmayogi platform. In these docs, "KB" and the `KB-iGOT` GitHub organisation refer to it. |
| **iGOT Karmayogi** | *Integrated Government Online Training*, the digital learning platform for civil servants that these docs describe. |
| **Karmayogi** | A learner on the platform: a civil servant. |
| **MDO** | *Ministry, Department or Organisation*: a government body whose employees use the platform. Each MDO has its own admins. |
| **MDO admin / CBP admin** | Admins of one MDO. They manage its users, bulk registration, training plans and reports in the MDO (org) portal. |
| **SPV admin / super-admin** | Karmayogi Bharat staff who manage the platform as a whole: they create organisations and their first admins, publish content, and issue registration links. |
| **Organisation hierarchy** | The parent/child structure of ministries, departments and organisations on the platform. See the Organisation Hierarchy feature. |

## Learning and content

| Term | Meaning |
|---|---|
| **Content** | Any learning item on the platform: a video, PDF, SCORM package, assessment, or a collection of them (course, program). Content is created, reviewed and published in the creation portal. |
| **Course** | A structured collection of content (modules → resources) that a learner enrols in, completes, and gets a certificate for. |
| **Program** | A bundle of several courses taken together (for example blended, curated, moderated or invite-only programs). |
| **Blended program** | A program that mixes online content with offline/classroom sessions, with batches, attendance and approvals. |
| **Assessment** | A test or quiz. It can be part of a course or stand on its own (a *standalone assessment*). |
| **CBP** | *Capacity Building Programme*: the generic term for any course, program or assessment offered to learners. |
| **CB plan / training plan** | A list of CBPs an MDO admin assigns to its users, with due dates. |
| **Batch** | One run of a course or program with its own dates, seats and enrolled learners. Open courses get an automatically managed open batch. |
| **Enrolment** | A learner's registration into a batch. Progress and completion are tracked against it. |
| **Content lifecycle** | The states content passes through: **Draft → Review → Live** (published), and possibly Retired. |
| **CQF** | *Course Quality Framework*: the scored checklist a course must pass before it can be published. |
| **Moderated / invite-only** | Access modes. *Moderated* content is visible only to chosen users or groups; *invite-only* courses, programs and assessments accept only invited learners. |
| **Marketplace** | Courses from external partner platforms (for example Coursera) that iGOT learners can find and enrol in. |
| **Karma points** | Reward points a learner earns for activity such as completing courses. They are kept in the *Karma Wallet*. |
| **Weekly claps** | Recognition earned by learners who are active on the platform in consecutive weeks. |
| **Competency** | A skill, behaviour or domain knowledge a role needs. Competencies are attached to content and to a learner's *competency passbook*. |
| **FRAC** | *Framework of Roles, Activities and Competencies*: Mission Karmayogi's model that describes each government role by its activities and the competencies they need. `frac-backend` stores it. |
| **Framework** | A named set of categories and terms (for example *competency area → theme → sub-theme*) used to tag content so it can be filtered and searched. The platform's main framework is configured in Knowlg's taxonomy service. |
| **Taxonomy** | The service and data that hold frameworks: their categories, terms and the links between terms. In practice "taxonomy" and "framework" are used together. |
| **Category / term** | Parts of a framework. A *category* is a dimension (for example "competency area"); a *term* is a value in it (for example "Behavioural"). |
| **DIAL code** | A short code (often shown as a QR) that points to a piece of content. It comes from Sunbird Knowlg. |

## Architecture and technology

| Term | Meaning |
|---|---|
| **Sunbird** | An open-source set of digital-public-good building blocks for learning platforms, maintained by the EkStep Foundation. iGOT is built on Sunbird. |
| **Sunbird-ED** | The education distribution of Sunbird. Its core services are the base the iGOT services are built around. |
| **Knowlg** | Sunbird's *knowledge* building block: content and its lifecycle, search, taxonomy / frameworks, DIAL codes. Main repos: `knowledge-platform`, `knowledge-platform-jobs`. |
| **Lern** | Sunbird's *learning* building block: users, organisations, roles, course batches, enrolments, progress, certificates. Main repos: `sunbird-lms-service`, `sunbird-course-service`. |
| **inQuiry** | Sunbird's assessment building block (`assessment-service`): question banks, question sets, submissions. |
| **Fork / customised** | KB-iGOT keeps its own copies (forks) of the Sunbird repositories. They stay close to upstream Sunbird but carry iGOT-specific changes, such as the v5 extended search. |
| **iGOT services / `cb-*` services** | Services written by Karmayogi Bharat for iGOT-only features, for example `sunbird-cb-ext` and `sunbird-cb-workflow`. "cb" stands for *capacity building*. |
| **Portal** | A web application for one kind of user: learner portal, MDO (org) portal, SPV admin portal, creation (content authoring) portal. |
| **Nginx** | The web server at the edge. It terminates HTTPS and splits traffic between the UI Proxy and Kong. |
| **UI Proxy** | `sunbird-cb-uiproxy`: the server that browser calls under `/apis` reach first. It holds the user's login session, swaps it for a token, and forwards allowed calls to Kong. |
| **Kong / API gateway** | The gateway that maps each public API URL to the internal service that serves it, and checks tokens, CORS and access rules. Its route map is in `sunbird-devops`. |
| **Keycloak** | The single sign-on (SSO) and identity provider: logins, passwords, tokens. |
| **Kafka** | The message broker. Services publish *events* (for example "course completed") to *topics*, and other services react to them, so services don't have to call each other directly. |
| **Topic** | A named Kafka channel for one kind of event. |
| **Flink job** | A long-running stream-processing job (Apache Flink) that consumes Kafka events, for example to index published content for search. |
| **DLQ** | *Dead-letter queue*: a Kafka topic where messages that failed processing are parked for inspection. |
| **Cassandra** | The main database for high-volume transactional data: users, enrolments, progress, karma points. |
| **Elasticsearch (ES)** | The search engine and index behind content search and the user/org directory. |
| **Neo4j** | A graph database holding the structure of content (course → module → resource) and frameworks. |
| **Postgres** | The relational database used for workflows, FRAC, marketplace records, and the BI warehouse. |
| **Redis** | An in-memory store used for caches, counters and leaderboards. |
| **GCS** | *Google Cloud Storage*: holds files such as content assets, uploads and report exports. |
| **ETL** | *Extract, transform, load*: copying data out of the live stores, reshaping it, and loading it somewhere else for reporting. |
| **cb-core-data** | iGOT's nightly analytics pipeline (Spark / DuckDB). Stage 0 extracts, Stage 1 pre-joins, and Stage 2 runs about 47 report, warehouse and cache jobs. See [ETL Analytics](#/etl-analytics). |
| **Pre-join (Stage 1)** | The step that joins the raw extracted tables once into shared, ready-to-use tables, so every report job doesn't have to repeat the joins. |
| **BI warehouse** | The Postgres database of reporting tables, rebuilt every night and mirrored to BigQuery. Looker dashboards read it. |
| **Helm chart** | A packaged Kubernetes deployment for one service. The platform's charts are in `sunbird-devops`. |
| **GKE** | *Google Kubernetes Engine*: the managed Kubernetes cluster the platform runs on. |

## Documentation conventions

| Term | Meaning |
|---|---|
| **SRS** | *Software Requirements Specification*: what a feature must do. |
| **HLD** | *High-Level Design*: the services and flows behind a feature. |
| **LLD** | *Low-Level Design*: classes, endpoints, tables and logic in detail. |
| **SDD** | *Software Design Document*: the consolidated design reference. |
| **Context diagram** | One picture of a feature and the actors and systems around it. |
| **◌ (verification marker)** | The component is known from how other services call it (API contracts, gateway routes, deployment config), but its source code has not been reviewed for these docs. Treat its internal details as unconfirmed. |
| **Q-numbers (Q9, Q11 …)** | Programme quarters, numbered in sequence from the start of the platform's delivery. They label when a capability was introduced, and appear in the *Release history* section at the end of feature overviews. These docs describe the platform as built; they do not track programme milestones. |
