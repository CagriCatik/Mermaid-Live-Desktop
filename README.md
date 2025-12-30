<div align="center">

# Mermaid Live Desktop

![Electron](https://img.shields.io/badge/Electron-28-47848F?style=flat-square&logo=electron&logoColor=white)
![React](https://img.shields.io/badge/React-18-blue?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite)
![FastAPI](https://img.shields.io/badge/FastAPI-0.109-009688?style=flat-square&logo=fastapi)
![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat-square&logo=python)
![Ollama](https://img.shields.io/badge/AI-Ollama_Local-black?style=flat-square&logo=openai)
[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/CagriCatik/Mermaid-Live-Desktop)

**A secure, locally-hosted AI diagramming Desktop Application.**

</div>

---

## Overview

Mermaid Live Desktop is a native desktop application designed to generate, edit, and repair Mermaid diagrams using local Large Language Models (LLMs). It combines a React/Electron frontend with a Python FastAPI backend to deliver a secure, offline-capable diagramming experience.

By leveraging **Ollama** locally, it ensures that sensitive system architectures and logic descriptions remain strictly on the host machine.

### Demonstration

**Semantic Generation**

Generate complex diagrams from natural language prompts using local AI models.

<div align="center">
  <img src="image/screenshot_1.png" alt="Semantic Generation" width="900">
</div>

**Mermaid Code Editor**

Refine your diagrams with a real-time preview and AI-powered syntax correction.

<div align="center">
  <img src="image/screenshot_2.png" alt="Mermaid Code Editor" width="900">
</div>



## Key Features

*   **Native Desktop Experience**: Runs as a standalone windowed application on Windows, Mac, or Linux.
*   **AI-Driven Generation**: Converts natural language descriptions into valid Mermaid syntax
*   **Self-Healing Capabilities**: Automatically detects and repairs syntax errors in generated diagrams via the AI engine.
*   **Local Privacy**: Runs entirely on localhost; no data is sent to external cloud APIs.
*   **Interactive Editor**: Includes live rendering preview, pan and zoom controls, and resizable interface panes.
*   **Export**: Support for saving diagrams as high-resolution SVGs.

## Technology Stack

*   **App Shell**: Electron
*   **Frontend**: React, TypeScript, Vite
*   **Backend**: Python, FastAPI
*   **AI Inference**: Ollama
*   **Rendering**: Mermaid.js

## Prerequisites

1.  **Node.js** (v18+)
2.  **Python** (v3.10+)
3.  **Ollama**: Installed securely on the host machine.

## Installation and Usage

### 1. Setup

**Backend Setup:**
```bash
cd backend
python -m venv venv
# Activate virtual environment (platform dependent)
pip install -r requirements.txt
```

**Frontend Setup:**
```bash
cd ../frontend
npm install
```

### 2. Run Desktop App
To start the full desktop experience (which handles launching the backend automatically):

```bash
cd frontend
npm run electron
```

---

## Alternative: Web and Docker Configuration

If you prefer running this as a web service or in a container, the following options are available.

### Docker Compose
```bash
docker-compose up --build
```
Access at `http://localhost:8080`.

### Manual Web Start
1.  **Backend**: `cd backend && python main.py`
2.  **Frontend**: `cd frontend && npm run dev`
3.  Open `http://localhost:5173`.

## Configuration

*   **Model Selection**: The application queries the local Ollama instance for available models.
*   **Select your preferred model from the dropdown menu in the header.**
*   **Prompts**: Prompt templates are located in `backend/templates/` and can be customized to adjust the AI's generation style.
