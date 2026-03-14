<div align="center">
  <h1>SpecScribe AI 🩺</h1>
  <p><strong>The Future of Precision Clinical Documentation</strong></p>
  <p>An advanced AI-powered clinical scribe engineered for modern healthcare professionals. It transforms patient-doctor consultations into streamlined, high-tech experiences.</p>

  [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
  [![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC)](https://tailwindcss.com/)
  [![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
</div>

<br />

> **SpecScribe AI** automatically transcribes clinical conversations, analyzes lesions via vision models, and generates structured SOAP notes—allowing clinicians to focus entirely on their patients, restoring the joy of medicine.

---

## 🌟 Key Features

### 1. 🎙️ Ambient Real-Time Scribing
- **Live Transcription**: High-accuracy, low-latency capture of the doctor-patient dialogue.
- **Smart Diarization**: Intelligently distinguishes between clinician and patient voices.
- **Zero-Interface Interaction**: Engage with patients fully while SpecScribe handles documentation in the background.

### 2. 📝 Intelligent SOAP Note Generation
- **AI Synthesis**: Instantly converts raw transcripts into structured **Subjective, Objective, Assessment, and Plan (SOAP)** notes.
- **Specialty-Focused**: Tailored for complex terminology (e.g., dermatology morphology, anatomical distribution).
- **Edit & Finalize**: Robust, intuitive interface to review and refine AI-generated notes before committing to the patient's record.

### 3. 👁️ AI Lesion Vision Analysis
- **Advanced Image Intelligence**: Upload or capture lesion images for instant AI pre-analysis.
- **Morphological Recognition**: Identifies critical features like borders, symmetry, color distribution, and more.
- **Clinical Decision Support**: Provides a preliminary analysis based on standard medical criteria (e.g., ABCDE).

### 4. 🏥 Patient Continuity Hub
- **Historical Context**: Centralized patient profiles detailing past encounters and progress over time.
- **Clinic Dashboard**: Track "Time Saved", documentation efficiency, and clinic throughput at a glance.

---

## 🛠️ Technology Stack

SpecScribe AI is built with modern, scalable, and enterprise-grade technologies:

- **Frontend Application**: Next.js (App Router), React 18, Tailwind CSS
- **AI / Speech-to-Text**: Deepgram Nova-2 (Ultra-fast ambient listening)
- **AI / Reasoning & Vision**: Anthropic Claude & OpenAI (Medical reasoning, SOAP generation, image analysis)
- **Backend & Database**: Supabase (PostgreSQL, Auth, Storage)

---

## 🚀 Getting Started

Follow these instructions to set up SpecScribe AI locally for development or to test the MVP.

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn package manager
- API Keys for **Deepgram**, **Anthropic/OpenAI**, and **Supabase**.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-org/specscribe-ai.git
   cd specscribe-ai
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Copy the example environment file and fill in your keys:
   ```bash
   cp .env.example .env.local
   ```
   *Required variables include Supabase credentials and AI provider keys.*

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open the App:**
   Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🤝 Contributing

We welcome contributions from developers, designers, and clinicians who share our vision of unburdening healthcare providers.

Please read our [Contributing Guidelines](CONTRIBUTING.md) to understand our workflow, code standards, and how to submit pull requests.

### Core Values
- **Clinician First**: Every feature we build should save time or reduce cognitive load.
- **Patient Privacy**: Security and data privacy (HIPAA compliance) are foundational.
- **Reliability**: Healthcare software must not fail. Always test thoroughly.

---

## 📜 Code of Conduct

To ensure a welcoming and inclusive community, all contributors and participants are expected to adhere to our [Code of Conduct](CODE_OF_CONDUCT.md).

---

## ⚖️ License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <p><em>Developed with ❤️ for the modern clinician. Let's cure burnout together.</em></p>
</div>
