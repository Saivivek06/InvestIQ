# 🧠 InvestIQ — AI Investment Committee

> Multi-agent AI investment analysis platform powered by LangGraph, Google Gemini 2.0 Flash, and Next.js 15.

![InvestIQ Banner](https://via.placeholder.com/1200x400/0d1117/6366f1?text=InvestIQ+AI+Investment+Committee)

## 🎯 Overview

InvestIQ simulates a real investment committee using AI. Enter any company name and watch 4 specialized AI agents independently analyze it, debate each other, and collectively decide: **INVEST** or **PASS**.

## ✨ Features

| Feature | Description |
|---|---|
| 🤖 Multi-Agent AI | Benjamin Graham, Cathie Wood, Risk Officer, Sentiment Analyst |
| 💬 Live Debate | Watch agents debate in real-time chat format |
| 📊 Rich Charts | Radar, Bar, Pie charts via Recharts |
| ⚡ What-If Simulator | Ask "what if revenue falls 20%?" and re-analyze |
| 🗣️ Follow-up Chat | Ask questions using the full analysis as context |
| 🧒 ELI5 Mode | Explain Like I'm 10 — simple analogies |
| 📈 Financial Data | Live Yahoo Finance integration |
| 📰 News Sentiment | NewsAPI integration |
| 🎨 Premium UI | Glassmorphism, Framer Motion, dark theme |

## 🏗️ Architecture

```mermaid
graph TD
    A[User Input] --> B[Next.js API Route]
    B --> C[Yahoo Finance]
    B --> D[News API]
    C --> E[LangGraph StateGraph]
    D --> E
    E --> F[Benjamin Graham Agent]
    E --> G[Cathie Wood Agent]
    E --> H[Risk Officer Agent]
    E --> I[Market Sentiment Agent]
    F --> J[Committee Debate Node]
    G --> J
    H --> J
    I --> J
    J --> K[Chairperson Node]
    K --> L[Final Decision]
    L --> M[Next.js Dashboard]
```

## 🚀 Quick Start

### 1. Clone & Install
```bash
git clone https://github.com/yourusername/investiq
cd investiq
npm install
```

### 2. Environment Variables
```bash
cp .env.example .env.local
# Add your GOOGLE_API_KEY
```

### 3. Run
```bash
npm run dev
# Open http://localhost:3000
```

## 🔑 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GOOGLE_API_KEY` | ✅ Yes | Google Gemini API key from [AI Studio](https://aistudio.google.com) |
| `NEWS_API_KEY` | ⚪ Optional | NewsAPI key from [newsapi.org](https://newsapi.org) |

## 🛠️ Tech Stack

- **Frontend**: Next.js 15 App Router, TypeScript, TailwindCSS, Framer Motion, Recharts
- **AI**: LangGraph.js, Google Gemini 2.0 Flash
- **Data**: Yahoo Finance API, NewsAPI
- **Validation**: Zod

## 🤖 Agent Personas

| Agent | Philosophy | Focus |
|---|---|---|
| **Benjamin Graham** | Value Investing | P/E ratio, intrinsic value, margin of safety |
| **Cathie Wood** | Growth Investing | Innovation, TAM, revenue growth |
| **Risk Officer** | Risk Management | Debt, competition, macroeconomics |
| **Market Sentiment** | Sentiment Analysis | News, analyst ratings, market perception |
| **Chairperson** | Synthesis | Final INVEST/PASS + thesis |

## 📦 Deployment (Vercel)

```bash
npm install -g vercel
vercel --prod
# Add environment variables in Vercel dashboard
```

## ⚠️ Disclaimer

This application is for **educational and demonstration purposes only**. It does not constitute financial advice. Always conduct your own research before making investment decisions.

---

Built with ❤️ for AI Engineering Internship · Vivek
