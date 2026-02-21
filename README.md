# 🎓 Capstone Report Generator (CRG)

CRG is a high-performance web application designed to automate the creation of professional B.Tech Capstone Project reports. Using a **Mandatory Academic Reasoning Workflow**, it analyzes a project title to determine its disciplinary context and generates a 30+ page document tailored specifically to the project's technical requirements.

---

## 🚀 Key Features

### 🧠 Intelligent AI Content Engine
- **Academic Reasoning Workflow:** Automatically categorizes projects into **Build** (Hardware/Software), **Non-Build** (Policy/Legal), or **Experimental** (Scientific) types to ensure disciplinary accuracy.
- **Strict Title Correlation:** Every generated paragraph is technically specific to the user's project title, avoiding generic "filler" text.
- **OpenRouter Integration:** Powered by **Gemini 2.0 Flash** for rapid, high-quality technical writing.

### 📄 Structural Automation
- **TOC Extraction:** Upload an existing `.docx` file to mirror its structure (Table of Contents) while generating 100% new, original content.
- **Dynamic Formatting:** Standardizes font (Times New Roman), margins, and alignment (Justified) to meet rigorous academic standards.
- **Automatic Grammar Logic:** Detects the number of students (1–4) and automatically adjusts the report's tone between *"I/My"* and *"We/Our"*.

### 🏆 University-Ready Templates
- **Front Matter Automation:** Generates professionally formatted Title Pages, Bonafide Certificates, Declarations, and Acknowledgements.
- **Native Word Tables:** Includes AI-generated technical tables and bulleted lists formatted as native Word elements for easy editing.

---

## 🛠️ Technical Stack

- **Frontend:** HTML5, CSS3 (Glassmorphism & Modern UI), Vanilla JavaScript.
- **AI Backend:** OpenRouter API (Google Gemini 2.0 Flash).
- **Libraries:**
  - `docx.js` — For high-fidelity `.docx` file generation.
  - `mammoth.js` — For parsing and extracting structure from reference Word files.

---

## 📖 How To Use

1. **Project Identity:** Enter your Project Title and a brief technical description.
2. **Student Details:** Add up to 4 team members; the system handles the grammar automatically.
3. **Reference (Optional):** Upload a previous report to use its Chapter structure as a template.
4. **Generate:** Click "Download Full Report" to receive a 25–35 page formatted document.

---

## ⚖️ Disclaimer
*This tool is intended to assist students in drafting and organizing their technical documentation. Users are encouraged to review AI-generated content for technical accuracy and academic integrity before final submission.*
