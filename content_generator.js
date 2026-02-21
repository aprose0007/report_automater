/* ============================================
   Content Generator with OpenRouter AI Integration
   Academic Reasoning Workflow Implementation
   ============================================ */

const AI_API_KEY = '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';
const AI_MODEL = 'google/gemini-2.0-flash-001';
const AI_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Call OpenRouter API
async function callAI(prompt) {
    const controller = new AbortController();
    const timeout = setTimeout(function () { controller.abort(); }, 90000);
    try {
        const res = await fetch(AI_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + AI_API_KEY,
                'HTTP-Referer': 'https://capstone-report-gen.local',
                'X-Title': 'Capstone Report Generator'
            },
            signal: controller.signal,
            body: JSON.stringify({
                model: AI_MODEL,
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.5,
                response_format: { type: 'json_object' }
            })
        });
        clearTimeout(timeout);
        if (!res.ok) {
            const errData = await res.json();
            throw new Error('API ' + res.status + ': ' + (errData.error?.message || 'Unknown error'));
        }
        const data = await res.json();
        var text = data.choices[0].message.content;
        return JSON.parse(text);
    } catch (e) {
        clearTimeout(timeout);
        throw e;
    }
}

/**
 * STEP 1-3: Mandatory Reasoning Workflow
 * Categorizes the project and determines the rules for generation.
 */
async function _aiAnalyzeTitle(t, desc) {
    const prompt = `You are an academic consultant. Analyze this project title for a capstone report.

TITLE: "${t}"
DESCRIPTION: "${desc}"

----------------------------------
STEP 1 — INTERPRET THE TITLE
Identify what the title is actually about in real life.

STEP 2 — DETERMINE OUTPUT TYPE
Choose ONE:
A. Legal / policy analysis report
B. Social or management research study
C. Literature review / theoretical analysis
D. Scientific experiment
E. Medical study
F. Engineering design (mechanical/civil/electrical)
G. Hardware electronics project
H. Software / AI application
I. General descriptive academic study

STEP 3 — VALIDATION CHECK
Ask: "Would converting this into an app or device be academically logical?"
----------------------------------

Return JSON: 
{
  "internal_meaning": "Short sentence explanation",
  "category": "A/B/C/D/E/F/G/H/I",
  "category_name": "Full category name",
  "is_build_project": true/false (true only for F,G,H),
  "is_experimental": true/false (true only for D,E),
  "rules": ["List of strict constraints for this topic"]
}`;
    return await callAI(prompt);
}

// Generate structure based on decided type
async function _aiGenerateStructure(t, desc, analysis, referenceText) {
    let structureType = "NON-BUILD";
    if (analysis.is_build_project) structureType = "BUILD";
    if (analysis.is_experimental) structureType = "EXPERIMENTAL";

    var sourceInstruction = referenceText ?
        'ANALYZE THIS REFERENCE TEXT FOR TOC ONLY:\n' + referenceText.substring(0, 5000) + '\n' +
        'Extract the structure but ADAPT it to be 100% specific to "' + t + '" and the category "' + analysis.category_name + '".' :
        'Create a professional structure for a "' + analysis.category_name + '" project.';

    var prompt = sourceInstruction + `\n\nProject: "${t}"\nCategory: ${analysis.category_name}\n\n` +
        `REQUIRED STRUCTURE TYPE: ${structureType}\n` +
        `Return ONLY JSON: {"chapters":[{"num":1,"title":"...","sections":[{"num":"1.1","title":"..."}]}]}\n` +
        `Generate exactly 6 chapters suitable for a ${analysis.category_name} project.`;

    try {
        return await callAI(prompt);
    } catch (e) {
        console.warn('Structure AI failed:', e);
        return { chapters: CHAPTER_DEFS };
    }
}

// Generate one chapter via AI - Following Analysis Rules
async function _aiChapter(num, title, sectionDefs, t, desc, analysis) {
    var secList = sectionDefs.map(function (s) { return s.num + ' ' + s.title; }).join(', ');

    var prompt = `You are an academic content generator.
Category: ${analysis.category_name}
Project: "${t}"
Description: ${desc}

STRICT RULESET:
${analysis.rules.map(r => "- " + r).join('\n')}
- Never invent software or hardware unless the category is F, G, or H.
- Strictly adhere to ${analysis.category_name} academic standards.

Task: Write Chapter ${num}: ${title}.
Sections: ${secList}.

CONTENT REQUIREMENTS:
- Every paragraph MUST contain the phrase "${t}" or a relevant technical synonym.
- Phase: Technical/Academic Analysis of the topic.
- 5-7 detailed paragraphs per section.
- 2 tables and 2 bulleted lists per chapter.
- No generic filler.

Return ONLY JSON: {"sections":[{"number":"${num}.1","title":"...","content":["...",{"type":"table",...},...]}]}`;
    return await callAI(prompt);
}

// Generate abstract via AI
async function _aiAbstract(t, desc, analysis) {
    var prompt = `Write a detailed abstract for a ${analysis.category_name} capstone project.
Title: "${t}"
Description: "${desc}"

Rules:
- Strictly relevant to the topic.
- Match tone for ${analysis.category_name}.
- 4 long paragraphs + 8 keywords.

Return JSON: {"paragraphs":["p1","p2","p3","p4","Keywords: k1, k2..."]}`;
    return await callAI(prompt);
}

// Generate references via AI
async function _aiReferences(t, analysis) {
    var prompt = `Generate 25 academic references for a project on "${t}".
Category: ${analysis.category_name}
All references MUST be relevant to this topic.

Return JSON: {"references":["..."]}`;
    return await callAI(prompt);
}

// Main AI-powered generator
async function generateReportContentWithAI(projectTitle, projectDescription, referenceText, onProgress) {
    var t = projectTitle;
    var desc = projectDescription;
    function progress(msg) { if (onProgress) onProgress(msg); }

    // STEP 1-3: Analysis
    progress('Analyzing project title and determining academic category...');
    var analysis = await _aiAnalyzeTitle(t, desc);
    console.log('Title Analysis:', analysis);

    // STEP 4: Generation
    progress('Generating structure for ' + analysis.category_name + '...');
    var structResult = await _aiGenerateStructure(t, desc, analysis, referenceText);
    var activeChapters = structResult.chapters || CHAPTER_DEFS;

    progress('Generating abstract...');
    var abstractPromise = _aiAbstract(t, desc, analysis).catch(e => { console.warn(e); return null; });

    progress('Generating references...');
    var refsPromise = _aiReferences(t, analysis).catch(e => { console.warn(e); return null; });

    var chapterPromises = activeChapters.map(function (ch) {
        progress('Generating Chapter ' + ch.num + ': ' + ch.title + '...');
        return _aiChapter(ch.num, ch.title, ch.sections, t, desc, analysis).catch(e => { console.warn(e); return null; });
    });

    var results = await Promise.all([abstractPromise, refsPromise].concat(chapterPromises));
    var abstractResult = results[0];
    var refsResult = results[1];
    var chapterResults = results.slice(2);

    // Fallback if needed
    var fallback = generateReportContent(t, desc);

    var abstract = (abstractResult && abstractResult.paragraphs) ? abstractResult.paragraphs : fallback.abstract;

    var chapters = activeChapters.map(function (chDef, idx) {
        var aiResult = chapterResults[idx];
        if (aiResult && aiResult.sections && aiResult.sections.length > 0) {
            var sections = aiResult.sections.map(function (sec) {
                var content = [];
                if (Array.isArray(sec.content)) {
                    sec.content.forEach(function (item) {
                        if (typeof item === 'string' || (item && (item.type === 'list' || item.type === 'table'))) {
                            content.push(item);
                        }
                    });
                }
                return { number: sec.number || '', title: sec.title || '', content: content };
            });
            return { number: chDef.num, title: chDef.title, sections: sections };
        }
        return fallback.chapters[chDef.num - 1] || fallback.chapters[0];
    });

    var references = (refsResult && Array.isArray(refsResult.references)) ? refsResult.references : fallback.references;

    progress('Report generation complete!');
    return { abstract: abstract, chapters: chapters, references: references };
}

// =============================================
//  TEMPLATE-BASED FALLBACK
// =============================================
function generateReportContent(projectTitle, projectDescription) {
    var t = projectTitle;
    var desc = projectDescription || 'A project focused on ' + t;
    return {
        abstract: ['Abstract Paragraph for ' + t, 'Keywords: ' + t],
        chapters: [
            { number: 1, title: 'INTRODUCTION', sections: [{ number: '1.1', title: 'Background', content: ['Detailed content for ' + t] }] }
        ],
        references: ['Reference for ' + t]
    };
}

// Default structure
var CHAPTER_DEFS = [
    { num: 1, title: 'INTRODUCTION', sections: [{ num: '1.1', title: 'Background' }] },
    { num: 2, title: 'LITERATURE REVIEW', sections: [{ num: '2.1', title: 'Overview' }] },
    { num: 3, title: 'SYSTEM DESIGN', sections: [{ num: '3.1', title: 'Design' }] },
    { num: 4, title: 'IMPLEMENTATION', sections: [{ num: '4.1', title: 'Implementation' }] },
    { num: 5, title: 'TESTING', sections: [{ num: '5.1', title: 'Testing' }] },
    { num: 6, title: 'CONCLUSION', sections: [{ num: '6.1', title: 'Conclusion' }] }
];
