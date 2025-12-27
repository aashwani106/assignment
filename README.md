# X-Ray: Algorithmic Debugging System

> **"Logs show you what happened. X-Ray shows you why."**

## 🧐 Problem Overview

Modern software relies heavily on non-deterministic, multi-step processes—such as LLM chains, Search & Rank algorithms, and complex business logic pipelines.

When these systems fail (e.g., a search returns zero results), traditional logging is insufficient. It tells you *that* a step failed, but rarely *why* specific candidates were filtered out or why a decision was made. Engineers are left digging through scattered logs to reconstruct the state.

**X-Ray solves this by providing transparency into the decision-making process itself.**

---

## 🛠 What I Built

I built a complete ecosystem for debugging algorithmic pipelines:

1.  **X-Ray SDK**: A lightweight, generic TypeScript library to instrument any Node.js/Browser code.
2.  **Interactive Dashboard**: A React-based UI to visualize traces, replay decisions, and inspect "Why" data.
3.  **Demo Ecosystem**: Two production-grade examples demonstrating the system's flexibility.

---

## 🏗 Architecture Overview

The system creates a **Trace** for every pipeline execution. Each Trace consists of multiple **Steps**.

### Data Model
*   **Trace**: `id`, `startTime`, `finalOutput`, `status` (PENDING/SUCCESS/FAILURE).
*   **Step**: The atomic unit of decision making. Key fields include:
    *   `input` / `output`: The raw data transformation.
    *   `reasoning`: A human-readable detailed explanation (The "Why").
    *   `evaluations`: A structured breakdown of candidates (e.g., specific Filter results).

### Storage
*   Currently uses `localStorage` to ensure the project is **zero-setup** and **portable** for this assignment.
*   The architecture is designed to easily swap this persistence layer for a database (Postgres/Redis) in production.

---

## ⚡ Tech Stack

*   **Core**: React 18, TypeScript, Vite
*   **Styling**: Tailwind CSS, Lucide Icons
*   **Ranking/Logic**: Custom simulation logic (Logic-heavy TypeScript)

---

## 🚀 How to Run Locally

1.  **Clone & Install**
    ```bash
    git clone <repo-url>
    cd assignment
    npm install
    ```

2.  **Start the Dev Server**
    ```bash
    npm run dev
    ```

3.  **Explore**
    *   Open [http://localhost:5173](http://localhost:5173).
    *   Use the **Demo Runner** sidebar to trigger pipelines.

---

## 📚 Using the SDK

The SDK is designed to be unobtrusive.

```typescript
import { xray } from '@/lib/xray/client';

async function runMyPipeline(userInput: string) {
  // 1. Start a Trace
  const traceId = xray.start({ name: 'My Pipeline', initialInput: { userInput } });

  try {
     // 2. Instrument a Step
     const results = await someSearchApi(userInput);
     
     xray.step(traceId, {
       name: 'Search Step',
       type: 'API',
       input: { query: userInput },
       output: { count: results.length },
       reasoning: 'Fetched 50 items from the vector DB.'
     });

     // ... perform more steps ...

     // 3. Finish
     xray.finish(traceId, { finalOutput: finalResult });
     
  } catch (error) {
     xray.finish(traceId, { error: error.message });
  }
}
```

---

## 🎮 Demo Pipelines

I implemented two distinct scenarios to prove the system's generality.

### 1. Competitor Selection Pipeline
*   **Scenario**: Given a product, find its best competitor match.
*   **Key Feature**: **Filter Transparency**.
*   **What to look for**: Click the "Apply Filters" step to see a table showing exactly *why* a candidate was rejected (e.g., "Price $120 > Max $100").

### 2. Movie Recommendation Engine (Netflix-style)
*   **Scenario**: Recommend a movie based on User Region and Preferences.
*   **Key Feature**: **Availability & Ranking**.
*   **What to look for**:
    *   **Geo-Blocking**: See movies fail because they aren't available in the User's region.
    *   **Ranking**: See the "Personalize" step to watch how a movie gets a "+2.0 Genre Boost" score.

---

## 💡 Design Decisions & Tradeoffs

### 1. Structured "Evaluations" Field
**Decision**: I added a dedicated `evaluations` array to the `XRayStep` schema.
**Reason**: Most debugging questions are "Why wasn't Item X picked?". A generic JSON blob is hard to read. A structured array allows the Dashboard to render a **Sortable Filter Table**, which is much higher value.

### 2. Synchronization (Polling vs WebSockets)
**Decision**: I used simple `setInterval` polling (initially) and React state for the Dashboard list.
**Tradeoff**:
*   *Pros*: Extremely simple, no backend server complexity required for the demo.
*   *Cons*: Not real-time.
*   *Mitigation*: Added manual "Refresh" controls for better UX in this client-side demo.

### 3. Monorepo-style Structure
**Decision**: Kept the Library, Demo, and Dashboard in one codebase.
**Reason**: Speed of development for the take-home assignment. In a real scenario, the SDK would be an npm package.

---

## 🔮 Future Enhancements

1.  **Times travel Debugging**: Click a step to "rewind" the application state to that moment.
2.  **Diff View**: Compare two traces side-by-side to see why today's run is different from yesterday's.
3.  **Search**: Full-text search across all inputs/reasons in the trace history.

---

## ⚠️ Limitations & Out of Scope

*   **Persistence**: Data is lost if you clear Browser LocalStorage.
*   **Concurrency**: The mock pipeline runs locally on the main thread (simulated async).
*   **Security**: No auth/ACLs on who can view traces.

---

*Built for the Equal Founding Engineer Assignment.*
