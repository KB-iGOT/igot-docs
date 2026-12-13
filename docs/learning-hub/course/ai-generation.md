## 1. AI-Powered Course Generation

This page covers AI-powered course generation: the AI course creation engine under development, its capabilities and the generation flow diagram. For the feature as a whole, see the [Course overview](index.md).

Investigated under Epics **KB-9851**, **KB-10505**, and Story **KB-8909**, the platform is developing an **AI-Driven Course Creation Engine** to resolve key bottlenecks: high authoring overhead, improper competency mapping, and inconsistent metadata.

### 1.1 Architectural Workflow & Capabilities

```mermaid
flowchart TD
    A["[User Input] Raw PDFs, Policy Documents, Guidelines, Videos, Text Prompts"] --> B["[AI Orchestration Layer] Document Parsing, Chunking & Embedding Pipeline"]
    B --> M1["Module 1: Outline & Structure Generator (Generates Modules, Units & LOs)"]
    B --> M2["Module 2: Metadata Rewriter (Rewrites descriptions, tags, duration)"]
    B --> M3["Module 3: Competency Auto-Mapper (Suggests FRAC v5 Themes & Sub-themes)"]
    B --> M4["Module 4: Assessment Generator (Synthesizes MCQs with rationale)"]
    B --> M5["Module 5: Audio/Video Transcription (Transcribes uploaded media)"]
    M1 --> C["[CBP Draft Content Hierarchy] Standard application/vnd.ekstep.content-collection"]
    M2 --> C
    M3 --> C
    M4 --> C
    M5 --> C
    C --> D["[Mandatory Human-in-the-Loop] Creator reviews, modifies, adjusts generated content"]
    D --> E["[CQF Quality Gate] Standard CQF Evaluation executed (AI content treated identically)"]
```

### 1.2 AI Capability Specification Matrix

| AI Capability | User Input | AI Processing / Model Pipeline | Generated Output | Human Validation Step | CQF Dependency | Implementation Status |
|---|---|---|---|---|---|---|
| **AI Metadata Generation & Rewriting** | Course Title & draft description | LLM Prompting via LangChain / Python API Gateway | Enriched description, standardized keywords, targeted summaries | Creator edits/approves generated fields in Basic Info | Must satisfy CQF metadata clarity rules | **Partially Implemented** (POC active in CBP) |
| **Automated Competency Suggestion** | Course text, uploaded slides/PDFs | Embedding similarity search against FRAC competency taxonomy | Recommended Behavioral, Functional, Domain themes | Creator manually accepts or dismisses recommended tags | Required to clear CQF Competency Alignment section | **Partially Implemented** (KB-8909 Story) |
| **One-Click Course Creation (POC)** | Raw source PDF / document manual | Text extraction, LLM outline chunking, module structuring | Structured draft course with modules, reading materials, quiz | Creator validates full course hierarchy and content | Subject to full standard CQF evaluation | **In Progress** (KB-10505 / KB-8909 POC) |
| **AI Assessment Generation** | Uploaded video transcript or module text | NLP extraction of key concepts; MCQ distractor generation | Practice Assessment QuestionSet (`vnd.sunbird.questionset`) | Creator reviews question stems, correct options, distractors | Validated under CQF Assessment Rigor criteria | **Planned / Under Development** |
| **Video Transcription & Subtitles** | Uploaded MP4 video file | Speech-to-text (Whisper/ASR pipelines) | WebVTT / SRT subtitle files and readable transcripts | Creator edits transcription errors | Feeds into CQF Accessibility and Metadata scores | **In Progress** (KB-9851) |

## 2. Diagrams

### Diagram 5: AI-Powered Course Generation Flow

```mermaid
flowchart TD
    A["User Uploads Raw Documents / Inputs Prompt"] --> B["Document Chunking & Vectorization"]
    B --> C["LLM Orchestrator (Ollama / vLLM)"]
    C --> D1["Outline"]
    C --> D2["Descriptions"]
    C --> D3["Competencies"]
    C --> D4["Assessments"]
    D1 --> E["Sunbird Hierarchy Assembler: JSON Collection"]
    D2 --> E
    D3 --> E
    D4 --> E
    E --> F["Content Portal Builder: Draft Created"]
    F --> G["Human Creator Validation & Editing"]
    G --> H["Standard CQF Quality Gate & Normal Lifecycle"]
```
