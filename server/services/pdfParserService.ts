import { createRequire } from 'module';
import type { SkillEntry, SkillLevel } from '../types.ts';

const require = createRequire(import.meta.url);

interface PdfParseResult {
  text: string;
  numpages: number;
}

const KEYWORD_MAP: Array<{ skill: string; patterns: RegExp[] }> = [
  { skill: 'Python', patterns: [/\bpython\b/i, /\bpandas\b/i, /\bnumpy\b/i] },
  { skill: 'HTML', patterns: [/\bhtml5?\b/i] },
  { skill: 'CSS', patterns: [/\bcss3?\b/i, /\btailwind\b/i, /\bsass\b/i, /\bscss\b/i] },
  { skill: 'JavaScript', patterns: [/\bjavascript\b/i, /\becmascript\b/i, /\bes6\b/i] },
  { skill: 'TypeScript', patterns: [/\btypescript\b/i] },
  { skill: 'React', patterns: [/\breact(?:\.js|js)?\b/i, /\bnext\.?js\b/i] },
  { skill: 'Node.js', patterns: [/\bnode(?:\.js|js)?\b/i, /\bexpress(?:\.js)?\b/i] },
  { skill: 'SQL', patterns: [/\bsql\b/i, /\bpostgresql\b/i, /\bmysql\b/i, /\bsqlite\b/i] },
  { skill: 'Java', patterns: [/\bjava\b/i, /\bspring\s*boot\b/i] },
  { skill: 'Git', patterns: [/\bgit\b/i, /\bgithub\b/i, /\bgitlab\b/i] },
  { skill: 'Responsive Design', patterns: [/\bresponsive\s*(?:web\s*)?design\b/i, /\bflexbox\b/i, /\bcss\s*grid\b/i] },
  { skill: 'REST APIs', patterns: [/\brest(?:ful)?\s*apis?\b/i, /\bapi\s*integration\b/i] },
  { skill: 'Authentication & Security', patterns: [/\bauthentication\b/i, /\bjwt\b/i, /\boauth\b/i, /\bowasp\b/i] },
  { skill: 'Docker', patterns: [/\bdocker\b/i, /\bcontainer(?:s|ization)?\b/i] },
  { skill: 'Excel', patterns: [/\bexcel\b/i, /\bpivot\s*tables?\b/i] },
  { skill: 'Power BI', patterns: [/\bpower\s*bi\b/i, /\bdax\b/i] },
  { skill: 'Statistics', patterns: [/\bstatistics\b/i, /\bhypothesis\s*testing\b/i, /\bprobability\b/i] },
  { skill: 'Data Visualization', patterns: [/\bdata\s*visualization\b/i, /\bmatplotlib\b/i, /\bseaborn\b/i, /\btableau\b/i] },
  { skill: 'Machine Learning', patterns: [/\bmachine\s*learning\b/i, /\bscikit-learn\b/i, /\bregression\b/i] },
  { skill: 'Deep Learning', patterns: [/\bdeep\s*learning\b/i, /\bpytorch\b/i, /\btensorflow\b/i, /\bneural\s*networks?\b/i] },
  { skill: 'Linear Algebra', patterns: [/\blinear\s*algebra\b/i, /\bmatrices\b/i] },
  { skill: 'Data Structures & Algorithms', patterns: [/\bdata\s*structures\b/i, /\balgorithms\b/i, /\bleetcode\b/i] },
  { skill: 'System Design', patterns: [/\bsystem\s*design\b/i, /\bmicroservices\b/i] },
  { skill: 'Figma', patterns: [/\bfigma\b/i] },
  { skill: 'UI Design', patterns: [/\bui\s*design\b/i, /\bvisual\s*design\b/i, /\bdesign\s*systems?\b/i] },
  { skill: 'UX Research', patterns: [/\bux\s*research\b/i, /\busability\s*testing\b/i, /\buser\s*interviews?\b/i] },
  { skill: 'Wireframing & Prototyping', patterns: [/\bwirefram(?:e|ing)\b/i, /\bprototyp(?:e|ing)\b/i] },
  { skill: 'Communication', patterns: [/\bcommunication\b/i, /\bteamwork\b/i, /\bpresentation\b/i] },
];

function inferSkillLevel(text: string, matchIndex: number): SkillLevel {
  const start = Math.max(0, matchIndex - 50);
  const end = Math.min(text.length, matchIndex + 90);
  const context = text.slice(start, end).toLowerCase();

  if (/\b(advanced|expert|proficient|extensive|senior|3\+\s*years|strong)\b/.test(context)) {
    return 'Advanced';
  }
  if (/\b(beginner|basic|familiar|introductory|learning|novice)\b/.test(context)) {
    return 'Beginner';
  }
  return 'Intermediate';
}

export interface ParsedResumeOutput {
  success: boolean;
  extractedTextSnippet: string;
  detectedSkills: SkillEntry[];
  pageCount: number;
  message: string;
}

export async function parseResumePdf(buffer: Buffer): Promise<ParsedResumeOutput> {
  // Verify PDF magic header (%PDF-)
  const header = buffer.subarray(0, 5).toString('ascii');
  if (header !== '%PDF-') {
    return {
      success: false,
      extractedTextSnippet: '',
      detectedSkills: [],
      pageCount: 0,
      message:
        'Uploaded file does not appear to be a valid PDF document. Please upload a text-based PDF or choose a Demo Resume Profile.',
    };
  }

  let extractedText = '';
  let pageCount = 1;

  try {
    // Load internal implementation directly to avoid pdf-parse's index.js test harness quirk
    const pdfParse = require('pdf-parse/lib/pdf-parse.js') as (
      dataBuffer: Buffer
    ) => Promise<PdfParseResult>;
    const result = await pdfParse(buffer);
    extractedText = (result.text || '').replace(/\s+/g, ' ').trim();
    pageCount = result.numpages || 1;
  } catch {
    return {
      success: false,
      extractedTextSnippet: '',
      detectedSkills: [],
      pageCount: 0,
      message:
        'Unable to extract text from this PDF file. It may be encrypted or image-based. Please select one of the Demo Resume Profiles below.',
    };
  }

  if (!extractedText || extractedText.length < 20) {
    return {
      success: false,
      extractedTextSnippet: '',
      detectedSkills: [],
      pageCount,
      message:
        'No selectable text was found in this PDF (it may be a scanned image). Please use one of the Demo Resume Profiles to continue.',
    };
  }

  const detectedSkills: SkillEntry[] = [];
  for (const item of KEYWORD_MAP) {
    for (const pattern of item.patterns) {
      const match = pattern.exec(extractedText);
      if (match && typeof match.index === 'number') {
        detectedSkills.push({
          name: item.skill,
          level: inferSkillLevel(extractedText, match.index),
        });
        break;
      }
    }
  }

  if (detectedSkills.length === 0) {
    return {
      success: false,
      extractedTextSnippet: extractedText.slice(0, 280),
      detectedSkills: [],
      pageCount,
      message:
        'PDF text was extracted, but no recognized technical skills were matched automatically. You can add skills manually or select a Demo Resume Profile.',
    };
  }

  return {
    success: true,
    extractedTextSnippet: extractedText.slice(0, 320),
    detectedSkills,
    pageCount,
    message: `Extracted ${detectedSkills.length} skills from ${pageCount} page(s) using simulated keyword matching.`,
  };
}
