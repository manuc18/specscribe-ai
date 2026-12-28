<div align="center">
  <h1>SpecScribe AI 🩺</h1>

  [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
  [![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC)](https://tailwindcss.com/)
  [![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
</div>

<br />

> **SpecScribe AI** is a synthetic-data documentation prototype with demo transcripts, a manual SOAP editor, and image attachments. The repository also contains an offline referral evidence retrieval benchmark. Use synthetic data in this prototype.

---

## 🌟 Key Features

### 1. 🎙️ Ambient Real-Time Scribing
- **Demo transcript**: Simulates a consultation for local workflow testing.

### 2. 📝 SOAP Note Editor
- **Manual documentation**: Clinicians can refer to the transcript while entering Subjective, Objective, Assessment, and Plan sections.
- **Draft and finalize**: Save an encounter as a draft or finalize the note after review.
- **Generation status**: Automated SOAP drafting is unavailable in this prototype. The [synthetic regression suite](evals/README.md) verifies that the endpoint returns an error without a draft.

### 3. Image attachments and encounter history

Attach images to a local encounter and reopen saved notes in the same browser.
Automated image analysis and billing suggestions are unavailable.

### 4. Referral intake review

Open **Referral Review** to review four administrative fields against attributed source excerpts and export the reviewed JSON. See the [packet format and held-out results](evals/referral/INTAKE.md).

Run the [Python benchmark](evals/referral/README.md) to compare retrieval baselines and inspect source-level failures. See the [engineering roadmap](docs/roadmap.md) for the audit and the next portfolio milestone.

---

## 🚀 Getting Started

Follow these instructions to set up SpecScribe AI locally for development or to test the MVP.

### Prerequisites

- Node.js 22 and npm
- Python 3.10 or newer for the evaluation scripts

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/manuc18/specscribe-ai.git
   cd specscribe-ai
   ```

2. **Install dependencies:**
   ```bash
   npm ci
   ```

3. **Run the synthetic demo:**
   ```bash
   npm run dev
   ```

4. **Open the app:**
   Navigate to [http://localhost:3000](http://localhost:3000) in your browser. The synthetic demo requires no credentials.

---

## 🤝 Contributing

We welcome contributions from developers, designers, and clinicians who share our vision of unburdening healthcare providers.

Please read our [Contributing Guidelines](CONTRIBUTING.md) to understand our workflow, code standards, and how to submit pull requests.

### Core Values
- **Clinician First**: Every feature we build should save time or reduce cognitive load.
- **Patient Privacy**: Use synthetic fixtures in the prototype and its tests.
- **Reliability**: Verify workflow changes against reproducible regression cases.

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
