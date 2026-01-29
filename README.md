# SentinelAI Malware Simulator

SentinelAI is an advanced, AI-powered cybersecurity educational tool designed to simulate the workflow of a SOC (Security Operations Center) analyst. It leverages the Gemini API to perform heuristic analysis on file metadata, providing tactical insights and risk assessments.

## 🚀 Core Features

### 🔍 Tactical Analysis Node
- **Heuristic Scanning:** Processes artifact metadata to predict malware families and risk levels using Gemini 3 Flash.
- **Dynamic Threat Index:** A visual gauge scaling from 0.0 to 10.0 with automatic UI theme shifting based on threat severity.
- **AI Analyst Chat:** A context-aware assistant for deep-diving into behavioral patterns and mitigation strategies.
- **Confidence Calibration:** Intelligent confidence scoring (0-100%) that measures the AI's certainty in its diagnosis.

### 🧬 Forensic Visualization
- **Interactive MITRE Matrix:** A tactical grid that groups detected techniques by parent tactics (Persistence, Stealth, etc.), providing on-click detailed TTP documentation.
- **Entropy Waveform:** Real-time SVG visualization of file randomness to detect packed/encrypted payloads.
- **Hex Dump Viewer:** Memory-offset simulator highlighting suspicious identifiers, registry keys, and API hooks.
- **Feature DNA Analysis:** Breakdown of static features like IAT imports and file metadata significance.

### 🛡️ Defense Engineering
- **MITRE ATT&CK® Mapping:** Automatic mapping of binary behaviors to the standard industry framework.
- **YARA Signature Engine:** Automated generation of SIEM-ready detection rules based on heuristic indicators.
- **Cyber Kill Chain:** Visual progression from initial delivery to final actions on objectives.

### 🔒 Operational Workflows
- **Quarantine Mode:** Simulates threat isolation by locking the UI into a "Secure Vault" state and preventing further virtual execution.
- **Console Trace:** A real-time log of the analysis node's internal structural decomposition steps.

## 🛠️ Technical Stack
- **Frontend:** React 19 + TypeScript
- **Styling:** Tailwind CSS + Custom Cyber-Grid Ambient Engine
- **Intelligence:** Google Gemini 3 (Flash-Preview)
- **Visuals:** SVG Telemetry & Preserved-3D CSS animations

## 📖 Usage
1. **Load Template:** Select a pre-configured profile (Ransomware, Spyware, Rootkit) or paste your own JSON metadata into the Heuristic Lab.
2. **Run Heuristic Scan:** Initiate the analysis pipeline and watch the processing trace.
3. **Explore Forensic Tabs:**
   - Use the **MITRE Matrix** to see the attack strategy.
   - Check **Entropy** to see if the malware is obfuscated.
   - Use the **Hex Dump** to hunt for hardcoded strings.
4. **Interact:** Chat with the AI Analyst to ask "How does this DLL hide itself?" or "What registry keys does it modify?".
5. **Mitigate:** Copy the YARA rule to your virtual clipboard and utilize the isolation suggestions.

---
*Educational Purpose: This tool is intended for cybersecurity students and professionals to practice triage logic and defense-in-depth strategies.*
