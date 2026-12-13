## 1. Q11 – Interactions in iGOT Course Videos

This page covers Q11 native interactions in course videos: why they were introduced, how they differ from SCORM-packaged video, the interaction types and the playback flow diagram. For the feature as a whole, see the [Course overview](index.md).

Investigated from approved **Q11 BRD** (`TPT/499974191`), this initiative modernizes video-based learning by decoupling interactivity from third-party SCORM authoring tools (e.g., Articulate, Adobe Captivate).

### 1.1 Strategic Rationale: "Video as an Interactive Application"

- **Legacy Bottlenecks:** External SCORM authoring required expensive desktop licenses, exported bulky zip files, suffered from fragile tracking in iframe wrappers, broke on mobile screens, and required full re-export for minor textual updates.
- **Q11 Paradigm:** The raw MP4 video remains **unmodified** on cloud storage. Interactivity is introduced as an **independent, timeline-referenced JSON metadata layer** rendered natively in the browser/mobile player over the HTML5 `<video>` tag.

### 1.2 Conventional vs Native Interactive Course Video

| Dimension | Conventional Course Video | Q11 Native Interactive Video | Business & Learner Impact |
|---|---|---|---|
| **Authoring Interface** | Upload raw MP4 or export SCORM package | Integrated CBP Timeline Editor with drag-and-drop overlays | Zero external license fees; 5-minute authoring turnaround |
| **Storage Architecture** | Video embedded inside monolithic zip package | Clean MP4 asset + lightweight JSON metadata overlay schema | 80% reduction in package storage; CDN caching optimization |
| **Learner Playback** | Passive play/pause/seek controls | Active auto-pausing, interactive overlays, bookmarked jumps | 3x increase in attention retention and active engagement |
| **Mobile Experience** | Fixed-aspect iframes; broken modal touch points | Fully responsive CSS3/HTML5 overlays adapting to player size | Seamless learning across desktop, m-web, Android, iOS |
| **Progress & Telemetry** | Monolithic completion signal upon 100% video seek | Fine-grained telemetry: interaction attempts, quiz scores, jumps | Real-time formative data sent to LRS/Cassandra |
| **Content Updates** | Re-record, re-author, re-export, re-upload full SCORM | Edit JSON overlay timestamps or question text without re-uploading MP4 | Instant turnaround for content maintenance |

### 1.3 Interaction Types & Timeline Logic

```mermaid
flowchart LR
    subgraph VT["Video Timeline:"]
        direction LR
        T0["00:00"] --> T1["[Marker 1: 02:30]"] --> T2["[Marker 2: 05:45]"] --> T3["10:00 (End)"]
    end
    T1 --> I1["Interaction: Auto-Pause<br/>Mandatory Single-Choice MCQ<br/>Validation: Server-side check"]
    T2 --> I2["Interaction: Optional<br/>Creator Bookmark: Jump to Summary"]
```

1. **Formative In-Video Quizzes:**
  - *Single Choice & Multiple Choice (MCQ):* Timeline hits timestamp Player auto-pauses Question card overlays frame Learner selects answer Immediate explanatory feedback rendered. If configured as mandatory, playback resumes only upon submission.
  - *True/False & Fill-in-the-Blank:* Compact UI prompt over video canvas.

2. **Creator-Defined Bookmarks & Table of Contents (TOC):**
  - Visual chapter markers placed along the seek bar allowing learners to jump directly to semantic topics.

3. **Hyperlinks & Reference Overlays:**
  - Non-blocking text annotations providing contextual definitions, background reading, or internal links to subsequent modules.

## 2. Diagrams

### Diagram 7: Q11 Interactive Video Playback Flow

```mermaid
flowchart TD
    A["Player Loads Video + Fetches Interactions JSON"] --> B["Video Playback Commences"]
    B --> C["Playhead Enters Interaction Timestamp"]
    C --> D["Trigger Player Auto-Pause"]
    D --> E["Render Responsive HTML5 Overlay"]
    E --> F["Learner Interacts with MCQ"]
    F --> G["Submit Selection to Validation Endpoint"]
    G --> H1["Answer Correct"]
    G --> H2["Answer Incorrect"]
    H1 --> I1["Display Explanation"]
    H2 --> I2["Display Hints / Retry"]
    I1 --> J["Interaction Condition Satisfied: Resume Video"]
    I2 --> J
    J --> K["Sync State & Score to Telemetry LRS"]
```
