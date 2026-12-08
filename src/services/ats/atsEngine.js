/**
 * CareerForge Explainable ATS Scoring Engine
 * Analyzes resume data and provides multi-dimensional ATS evaluation scores,
 * severity-classified issues, recommended fixes, and keyword distribution.
 *
 * Scores are derived from evidence found in the resume rather than fixed
 * baselines, so an empty resume scores low and a complete one scores high.
 */

import { analyzeKeywordCoverage, extractSkills, findSkillInText } from './keywordEngine.js';

// Action verbs database for content quality verification
const STRONG_ACTION_VERBS = [
  'architected', 'accelerated', 'engineered', 'spearheaded', 'developed',
  'implemented', 'delivered', 'optimized', 'reduced', 'increased', 'led',
  'collaborated', 'designed', 'launched', 'refactored', 'mentored',
  'automated', 'built', 'transformed', 'improved', 'deployed', 'orchestrated',
  'streamlined', 'scaled', 'owned', 'drove', 'established', 'migrated'
];

const EMAIL_PATTERN = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const PHONE_PATTERN = /(\+?\d[\d\s().-]{7,}\d)/;

const METRIC_PATTERN = /(?:\$|₹|€|£)\s?\d[\d,.]*(?:\s?(?:k|m|bn|billion|million))?|\b\d[\d,.]*\s?%|\b\d+(?:\.\d+)?\s?(?:x|k|m|users|customers|clients|projects|hours|days|weeks|months|million|billion)\b/gi;

const normalize = (value) => String(value ?? '').toLowerCase().replace(/\s+/g, ' ').trim();

const joinNonEmpty = (values) => values.filter(Boolean).join(' ');

const skillsToText = (skills) => {
  if (Array.isArray(skills)) return skills.filter(Boolean).join(' ');
  if (skills && typeof skills === 'object') return Object.values(skills).flat().filter(Boolean).join(' ');
  return '';
};

const assembleStructuredText = (resume) => {
  const info = resume.personalInfo || {};
  const experienceText = (resume.experience || []).map((exp) =>
    joinNonEmpty([exp.jobTitle, exp.company, exp.location, exp.description, (exp.achievements || []).join(' ')])
  ).join(' ');
  const educationText = (resume.education || []).map((edu) =>
    joinNonEmpty([edu.degree, edu.institution, edu.coursework])
  ).join(' ');
  const projectsText = (resume.projects || []).map((project) =>
    joinNonEmpty([
      project.name,
      Array.isArray(project.technologies) ? project.technologies.join(' ') : project.technologies,
      project.description,
      (project.achievements || []).join(' ')
    ])
  ).join(' ');
  const certificationsText = (resume.certifications || [])
    .map((cert) => joinNonEmpty([cert.name, cert.organization]))
    .join(' ');
  const languagesText = (resume.languages || [])
    .map((lang) => joinNonEmpty([lang.name, lang.proficiency]))
    .join(' ');

  return joinNonEmpty([
    info.fullName, info.professionalTitle, info.email, info.phone, info.location,
    info.linkedin, info.github, info.portfolio,
    resume.summary,
    experienceText,
    educationText,
    skillsToText(resume.skills),
    projectsText,
    certificationsText,
    languagesText
  ]);
};

const countActionVerbs = (text) => {
  const lowerText = normalize(text);
  if (!lowerText) return 0;
  return STRONG_ACTION_VERBS.filter((verb) => new RegExp(`\\b${verb}\\b`).test(lowerText)).length;
};

const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, Math.round(value)));

export const analyzeResumeATS = (resume, targetJobDescription = '') => {
  const criticalIssues = [];
  const improvements = [];
  const strengths = [];

  const safeResume = resume || {};
  const info = safeResume.personalInfo || {};
  const structuredText = assembleStructuredText(safeResume);
  const rawText = typeof safeResume.rawText === 'string' ? safeResume.rawText : '';
  const fullText = joinNonEmpty([rawText, structuredText]);
  const lowerText = normalize(fullText);
  const hasSubstantiveContent = fullText.replace(/\s+/g, '').length >= 40;

  const hasSummary = Boolean(String(safeResume.summary || '').trim()) || lowerText.includes('summary');
  const hasExperience = (safeResume.experience || []).some((exp) => exp && (exp.jobTitle || exp.company || exp.description))
    || lowerText.includes('experience')
    || lowerText.includes('employment');
  const hasEducation = (safeResume.education || []).length > 0 || lowerText.includes('education');
  const hasSkillsSection = skillsToText(safeResume.skills).trim().length > 0 || lowerText.includes('skills');

  const emailInText = Boolean(info.email) || EMAIL_PATTERN.test(fullText);
  const phoneInText = Boolean(info.phone) || PHONE_PATTERN.test(fullText);

  // -------------------------------------------------------------------------
  // 1. ATS Compatibility — contact details + standard sections + template risk
  // -------------------------------------------------------------------------
  let atsCompatScore = 94;

  const missingContact = [];
  if (!emailInText) missingContact.push('email address');
  if (!phoneInText) missingContact.push('phone number');

  if (missingContact.length > 0) {
    atsCompatScore -= missingContact.length > 1 ? 16 : 10;
    criticalIssues.push({
      id: 'crit_contact',
      title: 'Missing Essential Contact Details',
      severity: 'high',
      explanation: `Could not find a clear ${missingContact.join(' or ')} in the resume.`,
      whyItMatters: 'Recruiters and automated screeners will reject profiles without direct contact methods.',
      recommendedFix: 'Place your email and phone number at the very top of the resume in plain text.',
      action: 'open_builder'
    });
  } else {
    strengths.push('Contact information (email and phone) is clearly present at the top level.');
  }

  if (!hasExperience) {
    atsCompatScore -= 18;
    criticalIssues.push({
      id: 'crit_exp',
      title: 'Missing Standard Work Experience Section',
      severity: 'high',
      explanation: 'The Work Experience section is missing or uses non-standard heading names.',
      whyItMatters: 'ATS parsers look for terms like "Work Experience", "Professional Experience", or "Employment History".',
      recommendedFix: 'Add a dedicated section titled "Work Experience" with clear job titles and dates.',
      action: 'open_builder'
    });
  }

  if (!hasEducation) {
    atsCompatScore -= 8;
    improvements.push({
      id: 'imp_education',
      title: 'Education Section Not Detected',
      severity: 'medium',
      explanation: 'No education section or degree details were found.',
      whyItMatters: 'Many ATS filters look for degree or certification keywords, even when experience is the main signal.',
      recommendedFix: 'Add an "Education" section with your degree, institution, and graduation year.',
      action: 'open_builder'
    });
  }

  if (!hasSkillsSection) {
    atsCompatScore -= 10;
    criticalIssues.push({
      id: 'crit_skills',
      title: 'Missing Skills Section',
      severity: 'high',
      explanation: 'No dedicated skills section could be detected.',
      whyItMatters: 'Keyword-based ATS filters rely heavily on a clear, scannable skills list.',
      recommendedFix: 'Add a "Skills" section grouped by languages, frameworks, tools, and core competencies.',
      action: 'open_builder'
    });
  }

  if (!hasSummary) {
    atsCompatScore -= 6;
    improvements.push({
      id: 'imp_summary',
      title: 'Add a Professional Summary',
      severity: 'medium',
      explanation: 'No professional summary was detected near the top of the resume.',
      whyItMatters: 'A 2-3 line summary gives recruiters instant context and improves keyword density.',
      recommendedFix: 'Add a short summary stating your role, years of experience, and top 3 strengths.',
      action: 'open_builder'
    });
  }

  if (safeResume.templateId === 'template_01') {
    atsCompatScore = Math.min(100, atsCompatScore + 3);
  }

  // -------------------------------------------------------------------------
  // 2. Content Quality — action verbs, metrics, structure, conciseness
  // -------------------------------------------------------------------------
  const actionVerbCount = countActionVerbs(fullText);
  const metricMatches = fullText.match(METRIC_PATTERN) || [];
  const experienceEntries = safeResume.experience || [];
  const bulletCount = experienceEntries.reduce((total, exp) => total + (exp.achievements || []).filter(Boolean).length, 0);
  const usesFirstPerson = /\b(i|me|my)\b/.test(lowerText);

  let contentQualityScore = hasSubstantiveContent ? 20 : 0;
  contentQualityScore += Math.min(20, actionVerbCount * 4);
  contentQualityScore += Math.min(20, metricMatches.length * 4);
  if (String(safeResume.summary || '').trim().length >= 60) contentQualityScore += 8;
  else if (String(safeResume.summary || '').trim().length > 0) contentQualityScore += 4;
  if (bulletCount >= 3) contentQualityScore += 8;
  if (fullText.replace(/\s+/g, '').length >= 600) contentQualityScore += 8;
  if (hasSubstantiveContent && !usesFirstPerson) contentQualityScore += 4;
  contentQualityScore = clamp(contentQualityScore);

  if (actionVerbCount >= 4) {
    strengths.push(`Strong action-oriented phrasing detected (${actionVerbCount} high-impact verbs).`);
  } else {
    improvements.push({
      id: 'imp_verbs',
      title: 'Increase Action-Oriented Phrasing',
      severity: 'medium',
      explanation: 'Your bullet points rely on passive descriptions rather than strong action verbs.',
      whyItMatters: 'Resumes starting bullets with verbs like "Spearheaded", "Engineered", or "Delivered" score significantly higher with hiring managers.',
      recommendedFix: 'Begin every experience bullet point with an impactful past-tense action verb.',
      action: 'open_builder'
    });
  }

  if (metricMatches.length >= 3) {
    strengths.push(`Quantifiable impact metrics found (${metricMatches.length} measurable indicators present).`);
  } else {
    improvements.push({
      id: 'imp_metrics',
      title: 'Add Quantifiable Measurable Results',
      severity: 'medium',
      explanation: 'Few quantifiable metrics (percentages, dollar amounts, time saved) were detected in your accomplishments.',
      whyItMatters: 'Concrete metrics demonstrate actual business impact rather than listing routine duties.',
      recommendedFix: 'Quantify your impact (e.g., "Reduced load times by 40%", "Increased active users by 15k").',
      action: 'open_builder'
    });
  }

  // -------------------------------------------------------------------------
  // 3. Keyword Match & Skills Coverage — shared engine with job matcher
  // -------------------------------------------------------------------------
  const coverage = analyzeKeywordCoverage(fullText, targetJobDescription);
  const keywordScore = clamp(coverage.score);

  const skillsSectionText = skillsToText(safeResume.skills);
  const skillsFromAll = extractSkills(fullText);

  let skillsScore = 0;
  if (skillsFromAll.length > 0) {
    const required = coverage.required || [];
    if (required.length > 0) {
      const inSection = required.filter((skill) => findSkillInText(skillsSectionText, skill).found).length;
      const inResume = required.filter((skill) => findSkillInText(fullText, skill).found).length;
      // With a job description, skills should preferably live in the Skills
      // section. Without one, mentions anywhere in the resume count.
      const sectionWeight = coverage.hasJobDescription ? 0.3 : 0.1;
      skillsScore = clamp((((inSection * sectionWeight) + (inResume * (1 - sectionWeight))) / required.length) * 100);
    } else {
      skillsScore = clamp(35 + skillsFromAll.length * 5);
    }
  }

  if (coverage.requiredMissing.length > 0) {
    const missing = coverage.requiredMissing;
    improvements.push({
      id: 'imp_keywords',
      title: 'Target Keyword Coverage Gap',
      severity: coverage.requiredMissing.length >= 4 ? 'high' : 'medium',
      explanation: `Missing ${missing.length} of ${coverage.required.length} required keyword${coverage.required.length === 1 ? '' : 's'} (${missing.slice(0, 5).join(', ')}${missing.length > 5 ? ', ...' : ''}).`,
      whyItMatters: 'ATS filters reject candidates who do not meet the minimum keyword threshold for the role.',
      recommendedFix: 'Add the missing skills to your Skills section, then weave the most important ones into project bullets.',
      missingKeywords: missing,
      action: 'add_keywords'
    });
  } else if (coverage.required.length > 0) {
    strengths.push(`All ${coverage.required.length} required keywords for this role were found.`);
  }

  if (coverage.preferredMissing.length >= 3) {
    improvements.push({
      id: 'imp_preferred',
      title: 'Nice-to-Have Skills Missing',
      severity: 'low',
      explanation: `The role lists ${coverage.preferredMissing.length} preferred skills you do not mention (${coverage.preferredMissing.slice(0, 4).join(', ')}).`,
      whyItMatters: 'Preferred skills are often used as tie-breakers between similar candidates.',
      recommendedFix: 'Add any preferred skills you genuinely have to your Skills section.',
      missingKeywords: coverage.preferredMissing,
      action: 'add_keywords'
    });
  }

  if (coverage.contextMissing.length >= 2) {
    improvements.push({
      id: 'imp_context',
      title: 'Job-Specific Language Not Mirrored',
      severity: 'low',
      explanation: `The job description repeatedly uses ${coverage.contextMissing.slice(0, 4).join(', ')}, but these terms are absent from your resume.`,
      whyItMatters: 'Mirroring the employer\'s vocabulary helps both ATS parsers and human reviewers.',
      recommendedFix: 'Reference these themes in your summary or most relevant experience bullets.',
      action: 'open_builder'
    });
  }

  // -------------------------------------------------------------------------
  // 4. Formatting
  // -------------------------------------------------------------------------
  let formattingScore = hasSubstantiveContent ? 30 : 10;
  if (emailInText) formattingScore += 8;
  if (phoneInText) formattingScore += 7;
  if (info.linkedin || lowerText.includes('linkedin')) formattingScore += 5;

  const standardSections = [hasSummary, hasExperience, hasEducation, hasSkillsSection].filter(Boolean).length;
  formattingScore += standardSections * 5;

  const hasDatedEntries = (safeResume.experience || []).some((exp) => exp && (exp.startDate || exp.endDate || exp.currentPosition))
    || /\b(19|20)\d{2}\b/.test(fullText);
  if (hasDatedEntries) formattingScore += 5;
  formattingScore = clamp(formattingScore);

  // -------------------------------------------------------------------------
  // Final Overall Score (Weighted Average)
  // -------------------------------------------------------------------------
  const overallScore = clamp(
    atsCompatScore * 0.30 +
    contentQualityScore * 0.25 +
    keywordScore * 0.20 +
    skillsScore * 0.15 +
    formattingScore * 0.10,
    10,
    100
  );

  let compatibilityLabel = 'Excellent ATS Compatibility';
  if (overallScore < 50) compatibilityLabel = 'Needs Immediate Improvement';
  else if (overallScore < 65) compatibilityLabel = 'Moderate ATS Compatibility';
  else if (overallScore < 80) compatibilityLabel = 'Strong ATS Compatibility';

  return {
    atsScore: overallScore,
    compatibilityLabel,
    scores: {
      atsCompatibility: clamp(atsCompatScore),
      keywordMatch: keywordScore,
      contentQuality: contentQualityScore,
      skillsCoverage: skillsScore,
      formatting: formattingScore
    },
    criticalIssues,
    improvements,
    strengths,
    keywordDistribution: coverage.distribution,
    keywordCoverage: {
      hasJobDescription: Boolean(String(targetJobDescription || '').trim()),
      required: coverage.required,
      preferred: coverage.preferred,
      requiredFound: coverage.requiredFound,
      preferredFound: coverage.preferredFound,
      requiredMissing: coverage.requiredMissing,
      preferredMissing: coverage.preferredMissing,
      contextMissing: coverage.contextMissing
    }
  };
};
