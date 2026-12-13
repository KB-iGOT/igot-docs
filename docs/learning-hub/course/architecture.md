## 1. Complete Functional Architecture

This page covers the course architecture: the functional architecture, business and technical diagrams, the API catalogue and the data model. For the feature as a whole, see the [Course overview](index.md).

The course creation, management, and consumption ecosystem is built upon an event-driven microservices architecture hosted on Kubernetes.

```mermaid
flowchart TD
    subgraph UI["USER INTERFACE & PORTAL LAYER"]
        CP["Content Portal (CBP)<br/>(Creator, Reviewer,<br/>Publisher, SPV Admin)"]
        LP["Learner Portal (Web: Angular / M-Web)<br/>Learner Mobile App (Flutter: iOS/Android)"]
    end
    subgraph GW["REVERSE PROXY, API GATEWAY & SECURITY LAYER"]
        GWN["- Nginx Ingress Controller (SSL Termination, Rate Limiting, CORS)<br/>- API Proxy (/apis/proxies/v8/...)<br/>- Keycloak IAM & Session Management (OAuth2, Parichay SSO, Role Token Validation)"]
    end
    subgraph CORE["CORE MICROSERVICES LAYER"]
        CS["Content Service<br/>- Creation (/v3/create)<br/>- Hierarchy (/v3/hierarchy)<br/>- State Machine Transitions"]
        BS["Sunbird Course / Batch Service<br/>- Auto-Batch Generation (Open)<br/>- Enrolment Management<br/>- Progress Aggregator"]
        CQF["CQF Service<br/>- Schema & CSV Ingestion<br/>- Assessment Evaluator<br/>- Quality Tier Classifier"]
        Q11["Q11 Native Interactive Video Engine<br/>- Timeline JSON Metadata Manager<br/>- Video Player Overlay Controller<br/>- Client/Server Scoring Validator"]
        AI["AI Orchestration Service<br/>- Document Ingestion & Chunking<br/>- LLM Prompt Pipeline (Ollama)"]
        AS["Assessment Service & Sunbird<br/>QuestionSet Engine<br/>- Quiz Evaluation & Answer Checking"]
        CS --> CQF
        CQF --> AI
        BS --> Q11
        Q11 --> AS
    end
    subgraph DATA["DATA, STORAGE & TELEMETRY LAYER"]
        NEO[("Neo4j Graph DB<br/>(Content Metadata,<br/>Hierarchy Nodes,<br/>FRAC Competencies)")]
        CAS[("Apache Cassandra<br/>(Learner Progress,<br/>Batch Records,<br/>Certificates, CQF)")]
        ES[("ElasticSearch<br/>(Faceted Course Catalogue,<br/>Full-Text Search,<br/>Competency Index)")]
        OBJ[("Cloud Object Storage<br/>(MinIO / AWS S3)<br/>- MP4, MP3, HTML5,<br/>Certificates, Sub)")]
        KF["Apache Kafka & Flink<br/>(Real-Time Telemetry<br/>Event Streams, LRS,<br/>Flink Analytics)"]
        PG[("PostgreSQL<br/>(Audit Trails, Parichay<br/>Auth Data, User Profiles)")]
    end
    CP --> GW
    LP --> GW
    GW --> CORE
    CORE --> DATA
```

## 2. Business and Technical Architecture Diagrams

### Diagram 1: Course Ecosystem Context Diagram

```mermaid
flowchart LR
    EXT["EXTERNAL IDENTITIES<br/>Parichay SSO / Keycloak / Digilocker / NIC OpenID"]
    CC["Content Creator"]
    CR["Content Reviewer"]
    SP["SPV Publisher"]
    P["iGOT KARMAYOGI<br/>DIGITAL LEARNING PLATFORM<br/>- Content Portal (Angular)<br/>- Learner Portal (Web/App)<br/>- Core Learning APIs"]
    L["Learner<br/>Public Official /<br/>Karmayogi"]
    INT["EXTERNAL & PLATFORM INTEGRATIONS<br/>- FRAC Competency Repository (DoPT)<br/>- National Learning Record Store (LRS)<br/>- Sunbird RC Credential / Certificate Registry<br/>- ElasticSearch Composite Search"]
    EXT -->|"Authentication Tokens"| P
    CC -->|"Authoring"| P
    CR -->|"Review/Audit"| P
    SP -->|"Approve/Publish"| P
    L -->|"Enrol & Consume"| P
    L -->|"Browse Catalogue"| P
    P -->|"Issue Certificate"| L
    P -->|"Event Streams & Sync"| INT
```

### Diagram 2: Complete Course Creation-to-Consumption Flow

```mermaid
flowchart TD
    A["Creator: Initiation"] --> B["Authoring & Upload"]
    B --> B1["(Validate Name [10-70 chars], Assets #lt;= 400MB)"]
    B --> C["Content Settings"]
    C --> C1["(Tag Knowledge Level, Competency v3/v5, License)"]
    C --> D["CQF Self-Assessment"]
    D --> D1{"Meets Pass % Threshold?"}
    D1 -->|"NO"| E["Rework Required"]
    D1 -->|"YES"| F["Submit for Review"]
    F --> G["Reviewer Inspection"]
    G -->|"Reject"| H["Returned to Creator"]
    G -->|"Approve"| I["Queue for Publishing"]
    I --> J["SPV Publisher Audit"]
    J --> K["Publish to Live"]
    K --> L["Auto-Create Batch"]
    L --> M["Sync to ElasticSearch"]
    M --> N["Learner Discovers"]
    N --> O["1-Click Enrolment"]
    O --> P["Consume Course Assets<br/>(Videos, Q11 Overlays)"]
    P --> Q["Pass Final Assessment"]
    Q --> R["Receive Certificate"]
```

### Diagram 3: Course Review and Publishing State Machine

```mermaid
flowchart TD
    D1["DRAFT<br/>(Creator authoring, uploading, setting metadata, CQF)"]
    IR["IN-REVIEW<br/>(Reviewer evaluates content preview & CQF remarks)"]
    D2["DRAFT<br/>(Creator Rework)"]
    STP["SENTTOPUBLISH<br/>(In Publisher Queue)"]
    PR["PROCESSING<br/>(Manifest & Pack Worker)"]
    LV["LIVE<br/>(Discoverable & Open)"]
    D1 -->|"Trigger: Send for Review<br/>Condition: CQF Score #gt;= 50%"| IR
    IR -->|"Trigger: Reject Content<br/>Condition: Remarks mandatory"| D2
    IR -->|"Trigger: Approve Content<br/>Condition: Pass review"| STP
    STP -->|"Trigger: SPV Publish<br/>Condition: SPV CQF #gt;= 50%"| PR
    PR -->|"Trigger: Packaging Success"| LV
```

### Diagram 6: Learner Course Consumption Flow

```mermaid
flowchart TD
    A["Learner Discovers Course in Catalogue"] --> B["Inspects Course Details Page<br/>(Syllabus, Competencies, Health Score)"]
    B --> C["Clicks #quot;Enrol Now#quot;"]
    C --> D["System Joins Open Auto-Batch"]
    D --> E["Launch Course Player"]
    E --> F["Select Next Uncompleted Unit"]
    F --> G1["HTML5 Video Stream"]
    F --> G2["Non-Video Resource<br/>(PDF, HTML, Audio)"]
    G1 --> H["Q11 Interactive Markers"]
    H --> I["Track Leaf Node Progress"]
    G2 --> I
    I --> J["Generate Telemetry Event (ASSESS/END)"]
    J --> K["Update Cassandra: course_progress"]
```

### Diagram 8: Microservice Interaction Sequence

```mermaid
sequenceDiagram
    participant CB as Creator Browser
    participant NG as Nginx Gateway
    participant CS as Content Service
    participant CQ as CQF Service
    participant DB as Neo4j/Cassandra
    CB->>NG: POST /v3/create
    NG->>CS: Forward
    CS->>DB: Create Node
    DB-->>CS: Node Created
    CS-->>NG: HTTP 200
    NG-->>CB: Return ID (do_..)
    CB->>NG: POST /cqf/submit
    NG->>CQ: Forward
    CQ->>CQ: Calculate Score
    CQ->>DB: Save Report
    DB-->>CQ: Return Result
    CQ-->>NG: HTTP 200
    NG-->>CB: Return Score/Tier
    CB->>NG: PUT /v3/review
    NG->>CS: Forward
    CS->>CS: Verify CQF Tier
    CS->>DB: Update Status
    DB-->>CS: Status: In-Review
    CS-->>NG: HTTP 200
    NG-->>CB: HTTP 200 (OK)
```

### Diagram 9: Course Data Lifecycle

```mermaid
flowchart TD
    subgraph S1["1. AUTHORING STAGE (Ephemeral / Working Draft)"]
        A1["Uploaded media binaries"] --> A1S["Cloud Object Store (S3/MinIO bucket: /content-store)"]
        A2["Metadata, Draft Hierarchy"] --> A2S["Neo4j Graph DB (status: Draft, versionKey: ts)"]
        A3["Session State"] --> A3S["Redis (connect.sid, working cache)"]
    end
    subgraph S2["2. QUALITY & REVIEW STAGE (Audit Trail)"]
        B1["CQF QuestionSets & Weights"] --> B1S["Cassandra (sunbird_cqf.questionset)"]
        B2["Creator/Reviewer Assessment Submissions"] --> B2S["Cassandra (sunbird_cqf.assessments)"]
        B3["State Transition Audit Logs"] --> B3S["PostgreSQL (audit_events)"]
    end
    subgraph S3["3. PUBLISHED STAGE (Live Master)"]
        C1["Canonical Course Hierarchy"] --> C1S["Cloud Storage (do_.../artifact/do_..._toc.json)"]
        C2["Master Metadata"] --> C2S["Neo4j (status: Live, pkgVersion: N)"]
        C3["Discoverable Document"] --> C3S["ElasticSearch Cluster (composite-search index)"]
        C4["Open Batch Record"] --> C4S["Cassandra (sunbird.course_batch, status: 1)"]
    end
    subgraph S4["4. CONSUMPTION & TELEMETRY STAGE (Runtime Logs)"]
        D1["Player Raw Telemetry Events"] --> D1S["Kafka Topics (telemetry.raw)"]
        D2["Stream Aggregation"] --> D2S["Apache Flink Streaming Engine"]
        D3["Aggregated User Progress"] --> D3S["Cassandra (sunbird.user_content_consumption)"]
        D4["Verifiable Credentials"] --> D4S["Cassandra / PostgreSQL (certificate_registry)"]
    end
    S1 --> S2
    S2 --> S3
    S3 --> S4
```

### Diagram 10: Consolidated End-to-End Course Ecosystem

```mermaid
---
title: iGOT KARMAYOGI COURSE ECOSYSTEM
---
flowchart TD
    subgraph CE["CREATOR ENVIRONMENT"]
        CE1["- Parichay / OTP Login<br/>- 12-Language Selection<br/>- Content Builder Tree<br/>- Video & HTML Ingestion<br/>- FRAC Competency Tagging"]
    end
    subgraph GQ["GOVERNANCE & QUALITY"]
        GQ1["- Configurable CQF Engine<br/>- Weighted Section Scoring<br/>- Reviewer Audit & Remarks<br/>- SPV Publisher Gatekeeper<br/>- State Transition Engine"]
    end
    subgraph LR1["LEARNER RUNTIME"]
        LR2["- Web & Mobile Search<br/>- 1-Click Auto Enrolment<br/>- HTML5 Player / Offline<br/>- Q11 Native Interactions<br/>- Progress Auto-Tracking"]
    end
    subgraph GW["API GATEWAY ROUTING"]
        GW1["/apis/proxies/v8/action/content/...<br/>/apis/proxies/v8/cqfquestionset/..."]
    end
    subgraph MS["CORE MICROSERVICES"]
        MS1["Content Service"]
        MS2["CQF Service"]
        MS3["Course/Batch Service"]
        MS4["Assessment Engine"]
    end
    subgraph DP["DATA PLATFORM"]
        DP1[("Neo4j (Graph Metadata)")]
        DP2[("Cassandra (Batches/Progress)")]
        DP3[("ElasticSearch (Catalog)")]
        DP4[("S3 (Media)")]
    end
    CE --> GW
    GQ --> GW
    GW --> MS
    MS1 --> DP
    MS2 --> DP
    MS3 --> DP
    MS4 --> DP
    DP --> LR1
```

## 3. API and Integration Analysis

### 3.1 Microservice API Catalogue

| API Name / Endpoint | HTTP Method | Source Component | Target Service | Purpose & Payload Description | Auth & Security | Jira Reference |
|---|---|---|---|---|---|---|
| `/apis/proxies/v8/action/content/v3/create` | `POST` | CBP Web Client | Content Service | Initiates a new course shell. Payload: `name`, `contentType: "Course"`, `primaryCategory: "Course"`, `language: ["English"]`, `accessSetting:` `"allUsers"`, `framework: "igot"`. Returns: `identifier` (e.g., `do_11422731...`). | Cookie session (`connect.sid`), Bearer Token | KB-6847, SRS 274628914 |
| `/apis/proxies/v8/action/content/v3/read/{do_id}` | `GET` | CBP / Learner Portal | Content Service | Fetches detailed content metadata, creator contacts, reviewer IDs, competency mappings, and leaf nodes. | User session token | KB-6847, SRS 71434296 |
| `/apis/proxies/v8/action/content/v3/hierarchy/{do_id}` | `GET` | Course Player / CBP | Content Service | Retrieves complete tree structure: collection modules child resources with duration and MIME types. | User session token | KB-6847, SRS 71434251 |
| `/apis/proxies/v8/cqfquestionset/questionset/create` | `POST` | CBP Manage CQF | CQF Service | Creates an immutable CQF QuestionSet. Payload: `name`, `totalMarks`, `scoreCutoffType: "SectionLevel"`, `minimumPassPercentage`, `noOfSection`. | `SPV_PUBLISHER` role token | KB-6408, SRS 175702042 |
| `/apis/proxies/v8/cqfquestionset/submit` | `POST` | CBP Creator / Reviewer | CQF Service | Submits CQF evaluation. Payload: `contentId`, `versionKey`, `children: [options selected per question]`. Returns: Section scores and `overalAssessmentScore`. | User session token | KB-6547, SRS 175702042 |
| `/apis/proxies/v8/``cqfquestionset/result` | `POST` | CBP Reviewer / Publisher | CQF Service | Fetches stored CQF evaluation report, section percentages, and question remarks for audit. | User session token | KB-6547, SRS 175702042 |
| `/apis/proxies/v8/action/content/v3/review` | `POST` | CBP Reviewer | Content Service | Submits course for review or updates review state. Verifies that CQF overall passing threshold is satisfied. | `CONTENT_REVIEWER` role | KB-7066, PRD 271450154 |
| `/apis/proxies/v8/action/content/v3/publish` | `POST` | CBP SPV Publisher | Publish Service | Triggers automated packaging worker, Neo4j `Live` state transition, and Cassandra batch generation. | `SPV_PUBLISHER` role | KB-7066, KB-7126 |
| `/apis/proxies/v8/course/v1/enrol` | `POST` | Learner Portal | Course Service | Enrols user into active open batch. Payload: `courseId`, `batchId`, `userId`. Returns: enrolment status. | Learner Auth Token | KB-1950 |
| `/apis/proxies/v8/video/v1/interactions/{do_id}` | `GET` | Q11 Player Engine | Interaction Service | Fetches JSON timeline metadata defining interactive overlay markers, timestamps, and quiz payloads. | Learner Auth Token | Q11 BRD (TPT/499974191) |

## 4. Data Model and Business Entity Relationships

### 4.1 Entity-Relationship Model

```mermaid
flowchart TD
    CN["COURSE NODE<br/>(Collection Root)<br/>- identifier (do_id)<br/>- name (10-70 chars)<br/>- accessSetting<br/>- status (Draft/Live)<br/>- pkgVersion"]
    MN["MODULE NODE<br/>(Course Unit)<br/>- identifier (do_id)<br/>- name<br/>- index / order"]
    RN["RESOURCE NODE<br/>(Leaf Learning Item)<br/>- identifier (do_id)<br/>- mimeType (mp4/html)<br/>- duration (seconds)<br/>- artifactUrl"]
    CM["COURSE METADATA<br/>- competencies_v3/v5<br/>- license (CC BY 4.0)<br/>- knowledgeLevel<br/>- duration"]
    QV["Q11 VIDEO OVERLAY<br/>- interactionId<br/>- timestamp (seconds)<br/>- interactionType<br/>- payload (Quiz JSON)"]
    CE["CQF EVALUATION<br/>- assessmentId<br/>- creatorScore<br/>- reviewerScore<br/>- qualificationTier"]
    CN -->|"1:N"| MN
    MN -->|"1:N"| RN
    CN -->|"1:1"| CM
    RN -->|"1:1 (Optional)"| QV
    CM -->|"1:N"| CE
```

### 4.2 Storage Service Ownership

- **Neo4j Graph Database:** Owns nodes and relationships for `Course`, `Module`, `Resource`, and `FRAC Competency`.
- **Apache Cassandra:**
  - `sunbird.course_batch`: Stores auto-created open batch records (`batchId`, `startDate`, `enrollmentType: "open"`).
  - `sunbird.user_content_consumption`: Stores per-user progress (`completedCount`, `progress`, `status`).
  - `sunbird_cqf.assessments`: Stores JSON submissions and category-wise percentage calculations for CQF.

- **ElasticSearch** (`composite-search` index): Stores denormalized course documents containing full text, tags, competency themes, and rating summaries for real-time sub-second search querying.
- **Cloud Object Store (S3/MinIO):** Stores binary video files (`.mp4`), audio (`.mp3`), zipped web artifacts (`.html`), generated certificates (`.pdf`/`.svg`), and `toc.json` hierarchy manifests.
