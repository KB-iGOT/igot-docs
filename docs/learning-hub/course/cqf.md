## 1. Course Quality Framework (CQF)

This page covers the Course Quality Framework (CQF): how course quality is configured, scored and enforced before publishing, with the CQF evaluation workflow diagram. For the feature as a whole, see the [Course overview](index.md).

### 1.1 Architecture & Governance

Introduced via Epic **KB-6407**, the **Configurable CQF** transitioned the platform from unmonitored static checklists to a mathematically governed quality management engine.

```mermaid
flowchart TD
    A["SPV Publisher (Manage CQF)"] --> B["Defines Schema & Thresholds"]
    B --> C["Bulk CSV Upload"]
    C --> D["Published (Immutable)"]
    D --> E["Content Creator: Takes CQF Self-Assessment (Must achieve #gt;= Pass % to unlock #quot;Send for Review#quot;)"]
    E --> F["Content Reviewer: Audits Creator Score"]
    F --> G["Retakes CQF Test & Adds Question-Level Remarks"]
    G --> H["SPV Publisher: Audits Both Reports"]
    H --> I["Takes CQF Test"]
    I --> J["Must achieve #gt;= Pass % to Publish Live"]
```

- **Governance Authority:** Only the **SPV Publisher** can create and activate a CQF.
- **Immutability:** Once published, a CQF schema cannot be modified or deleted. To change criteria, the SPV Publisher must draft and publish a new CQF version.
- **Single Active Version:** Only one active CQF exists on the platform at any time.
- **Backward Compatibility Principle:** Newly created courses adopt the latest published CQF. Courses in `Draft` or `Under Review` retain the CQF version active at the time of their creation.

### 1.2 Evaluation Structure & Question Schema

A CQF consists of multiple **Categories / Sections**, each containing weighted questions.

- **Bulk Upload Columns (CSV):** `Question No`, `Question Type`, `Maximum marks per question`, `Question`, `Option 1`, `Option 1 Weight`, `Option 2`, `Option 2 Weight`, `Option 3`, `Option 3 Weight`, `Option 4`, `Option 4 Weight`.
- **Standard Response Options:**
  - `Meets Criteria` (Full weight / 100% of mark)
  - `Partially Meets Criteria` (Partial weight / typically 50%)
  - `Doesn't Meet Criteria` (0 marks)
  - `Not Applicable` (Excluded from category denominator)

### 1.3 Mathematical Scoring Formulas & Thresholds

The CQF employs a two-tier hierarchical score aggregation algorithm:

#### Category Score Calculation

For each category with questions:

- **Category Qualification:** If , the category evaluates to **Qualified**; otherwise, **Not Qualified**.

#### Overall Cumulative Score Calculation

Each category is assigned a weightage , such that .

#### Platform Qualification Tiers

Based on the computed **Overall CQF Score**, the platform automatically classifies the course:

- **(Default 50%):** **Does Not Qualify** (Submission/Publishing strictly blocked).
- **:** **iGOT Basic** (Eligible for review/publishing).
- **:** **iGOT Intermediate**.
- **:** **iGOT Advanced**.

### 1.4 Detailed CQF Dimension & Evaluation Parameter Matrix

*(Extracted from approved CQF criteria and Content Portal test suites)*

| Quality Dimension | Evaluation Parameter | Validation Rule / Prompt | Standard Weightage | Calculation / Scoring Logic | Pass/Fail Condition | Evidence Source |
|---|---|---|---|---|---|---|
| **Pedagogical Alignment** | Learning Objectives (LO) Clarity | Are clear, measurable LOs defined for each module? | 20% | Binary/Weighted (Meets: 1.0, Partial: 0.5, Fails: 0.0) | Category score | KB-6407, KB-6409 |
| **Pedagogical Alignment** | Competency Framework Fit | Are activities directly mapped to FRAC Behavioral/Functional/Domain levels? | 15% | Option-based rubric | Category score | KB-6407, Content Settings |
| **Content Quality & Richness** | Modular Chunking | Is content broken into micro-learning units ( per video)? | 15% | Assessed based on resource duration aggregation | Category score | PRD 271450154 |
| **Content Quality & Richness** | Multimedia Polish & Audio Clarity | Is audio clear, consistent, without background noise or accents hindering comprehension? | 15% | Reviewer subjective rubric | Category score | KB-8909, KB-6409 |
| **Assessment & Rigor** | Assessment Alignment | Does the course include formative practice quizzes and summative evaluation? | 20% | Validates presence of Sunbird QuestionSet in collection | Category score | KB-6276, SRS 274628785 |
| **Technical & Metadata Integrity** | Naming & Description Norms | Does Course Name and Module Name conform to 10–70 character limits and regex rules? | 15% | Automated validation combined with CQF checklist | Category score | KB-6847, PRD 271450154 |

## 2. Diagrams

### Diagram 4: CQF Evaluation Workflow

```mermaid
flowchart TD
    A["Start CQF Evaluation"] --> B["Fetch Active CQF QuestionSet"]
    SRC["(From Sunbird QuestionSet Service)"] --> B
    B --> C["Evaluate Category 1...M"]
    C --> C1["Response per Question: Meets (1.0) #124; Partial (0.5) #124; Fails (0.0) #124; NA"]
    C --> D["Compute Category Score % = (Earned Marks / Max Marks) * 100"]
    D --> D1{"Check Category Threshold: Score #gt;= Section Passing % ?"}
    D1 -->|"YES"| Q1["Mark #quot;Qualified#quot;"]
    D1 -->|"NO"| Q2["Mark #quot;Not Qualified#quot;"]
    D --> E["Compute Overall Weighted Score % = SUM(Category Score * Category Weight / 100)"]
    E --> F{"Determine Quality Tier"}
    F -->|"Score #lt; 50%"| T1["DOES NOT QUALIFY"]
    T1 --> T1A["(Block #quot;Send for Review#quot; / #quot;Publish#quot;)"]
    F -->|"50% #lt;= Score #lt; 60%"| T2["iGOT BASIC"]
    T2 --> T2A["(Unlock Next Stage)"]
    F -->|"60% #lt;= Score #lt;= 70%"| T3["iGOT INTERMEDIATE"]
    F -->|"Score #gt; 70%"| T4["iGOT ADVANCED"]
```
