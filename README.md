# Sagnik Ghosal — AIML & Data Engineer Portfolio

A static, frontend-only **React + Vite** portfolio website built for **GitHub Pages** (`/Portfolio/`), featuring a Canva-inspired dark engineering theme with a persistent **Dark / Light** mode toggle.

---

## Sections & Highlights

- **Hero & Systems Stack:** Role summary, verified impact KPIs (`200K+` lineages automated at `98%` accuracy, `75%` effort reduction via `4` Airflow DAGs, `<30s` local CPU RAG, `ICIIP 2025` & `GATE DA AIR 2892`), and quick links.
- **Experience & Internships:** Cognizant (`Programmer Analyst Trainee`, AIA MDM DQG), Cognizant (`Talend Data Management`), Infosys Springboard (`UpSkill Vision`), and AICTE TechSaksham.
- **Featured Projects:** Filterable showcase (`All`, `AI & GenAI`, `Computer Vision`, `Web & Automation`) covering `Resume Tailor AI`, `Motion Mirror / TPS_App`, `AI vs. ML Chess Bot`, `KBC Quiz App`, and `YouTube Query Automation`, plus an expandable drawer of additional public GitHub repositories.
- **Technical Skills & Education:** Categorized stack pills and academic milestones (`B.Tech AIML`, `STCET`, `CGPA 8.22`).
- **Achievements & Direct Links:** ICIIP 2025 paper, GATE DA/CS ranks, CodeChef/LeetCode profiles, and minimal clickable contact cards with one-click copy.
- **Browser-Only GraphRAG Chatbot:** Floating `Ask Projects AI` assistant serving `public/rag/` (`chunks.json`, `entities.json`, `graph.json`) directly from GitHub Pages with **WebGPU `Qwen2.5-0.5B-Instruct`** as the default engine and automatic/toggleable **Instant Graph + BM25 Fallback**.

---

## Local Development

```cmd
npm install
npm run dev
```

## Production Build & GitHub Pages Preview

```cmd
npm run build
npm run preview
```

Configured with `base: '/Portfolio/'` in `vite.config.js` and an automated GitHub Actions deployment workflow in `.github/workflows/deploy.yml`.
