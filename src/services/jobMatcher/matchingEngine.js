/**
 * resumebuild Job Matching Engine
 * Compares candidate resume profiles against targeted job descriptions using
 * weighted scoring metrics. Uses the shared keyword engine so required vs
 * preferred skills are scored consistently with the ATS analyzer.
 */

import { extractJobRequirements, analyzeKeywordCoverage, findSkillInText } from '../ats/keywordEngine.js';

const ROLE_PATTERN = /(engineer|developer|designer|manager|analyst|scientist|architect|consultant|specialist|lead|director|administrator)/i;
const YEAR_PATTERN = /(19|20)\d{2}/;

const parseYear = (value) => {
  if (!value) return null;
  if (typeof value === 'number') return value;
  const match = String(value).match(YEAR_PATTERN);
  return match ? parseInt(match[0], 10) : null;
};

const estimateCandidateYears = (experience = []) => {
  const currentYear = new Date().getFullYear();
  let hasDates = false;
  let total = 0;

  experience.forEach((exp) => {
    const start = parseYear(exp.startDate);
    if (!start) return;
    const end = exp.currentPosition ? currentYear : parseYear(exp.endDate) || currentYear;
    if (end >= start) {
      total += end - start;
      hasDates = true;
    }
  });

  if (hasDates) return Math.max(1, total);
  return experience.filter((exp) => exp && (exp.jobTitle || exp.company)).length * 2;
};

const ROLE_PHRASE = /((?:[A-Z][a-zA-Z]*\s+){0,3}(?:Engineer|Developer|Designer|Manager|Analyst|Scientist|Architect|Consultant|Specialist|Lead|Director|Administrator)\b)/i;
const SENTENCE_HINT = /\b(we are|you will|join our|looking for|responsible for|work with|team of|our team)\b/i;

const looksLikeSentence = (value) => SENTENCE_HINT.test(value);

const extractJobTitle = (text) => {
  const cleanTitle = (value) => value.trim().replace(/[.,;:]$/, '').replace(/\s+/g, ' ');

  const labelled = text.match(/(?:job\s*title|title|role|position)[:\s-]+([^\n]+)/i);
  if (labelled) {
    const captured = cleanTitle(labelled[1]);
    if (!looksLikeSentence(captured) && captured.length <= 60) return captured;

    // Long "About the Role: We are looking for a Senior Frontend Engineer…"
    // style lines: pull out the capitalized role phrase instead of truncating
    // the sentence.
    const phrase = captured.match(ROLE_PHRASE);
    if (phrase) return cleanTitle(phrase[1]);
  }

  const lines = text.split(/\r?\n/).map((line) => cleanTitle(line)).filter(Boolean);
  const candidates = lines
    .filter((line) => ROLE_PATTERN.test(line) && line.length <= 60 && !looksLikeSentence(line))
    .sort((a, b) => a.length - b.length);
  return candidates[0] || 'Target Role';
};

const dedupe = (values) => [...new Set(values)];

export const calculateJobMatch = (resume, jobDescriptionText, companyName = 'Target Company', customWeights = {}) => {
  const text = (jobDescriptionText || '').trim();
  if (!text) {
    throw new Error('Please provide a job description to calculate job match alignment.');
  }

  const safeResume = resume || {};

  // Configurable Weights (defaults to spec section 15)
  const weights = {
    requiredSkills: customWeights.requiredSkills ?? 0.35,
    experience: customWeights.experience ?? 0.20,
    keywords: customWeights.keywords ?? 0.20,
    responsibilities: customWeights.responsibilities ?? 0.15,
    education: customWeights.education ?? 0.05,
    preferredSkills: customWeights.preferredSkills ?? 0.05
  };

  const resumeSkillsList = Array.isArray(safeResume.skills)
    ? safeResume.skills.filter(Boolean)
    : Object.values(safeResume.skills || {}).flat().filter(Boolean);

  const resumeText = [
    safeResume.summary || '',
    (safeResume.experience || []).map((exp) => `${exp.jobTitle || ''} ${exp.company || ''} ${exp.description || ''} ${(exp.achievements || []).join(' ')}`).join(' '),
    (safeResume.education || []).map((edu) => `${edu.degree || ''} ${edu.institution || ''} ${edu.coursework || ''}`).join(' '),
    resumeSkillsList.join(' '),
    (safeResume.projects || []).map((project) => `${project.name || ''} ${project.description || ''} ${(project.achievements || []).join(' ')}`).join(' ')
  ].join(' ');

  const resumeLower = resumeText.toLowerCase();

  // Extract requirements with required/preferred separation
  const requirements = extractJobRequirements(text);
  const required = requirements.requiredSkills || [];
  const preferred = requirements.preferredSkills || [];
  const contextKeywords = requirements.contextKeywords || [];

  const isPresent = (skill) => findSkillInText(resumeText, skill).found;

  const matchedRequired = required.filter(isPresent);
  const missingRequired = required.filter((skill) => !isPresent(skill));
  const matchedPreferred = preferred.filter(isPresent);
  const missingPreferred = preferred.filter((skill) => !isPresent(skill));

  // Sub-scores
  let skillsMatchScore;
  if (required.length > 0 || preferred.length > 0) {
    const totalWeight = required.length * 3 + preferred.length;
    skillsMatchScore = Math.round(((matchedRequired.length * 3 + matchedPreferred.length) / totalWeight) * 100);
  } else {
    const foundContext = contextKeywords.filter((keyword) => resumeLower.includes(keyword)).length;
    skillsMatchScore = contextKeywords.length > 0
      ? Math.round((foundContext / contextKeywords.length) * 100)
      : 60;
  }

  const keywordCoverage = analyzeKeywordCoverage(resumeText, text);
  const keywordsScore = keywordCoverage.score;

  const candidateYears = estimateCandidateYears(safeResume.experience || []);
  const yearsRequiredMatch = text.match(/(\d+)\s*\+?\s*(?:years|yrs)/i);
  const yearsRequired = yearsRequiredMatch ? parseInt(yearsRequiredMatch[1], 10) : null;

  let experienceScore;
  if (yearsRequired) {
    const ratio = Math.min(1, candidateYears / yearsRequired);
    experienceScore = Math.round(45 + ratio * 55);
  } else {
    const roleCount = (safeResume.experience || []).filter((exp) => exp && (exp.jobTitle || exp.company)).length;
    experienceScore = roleCount >= 3 ? 92 : roleCount === 2 ? 82 : roleCount === 1 ? 68 : 40;
  }

  const foundContext = contextKeywords.filter((keyword) => resumeLower.includes(keyword)).length;
  const responsibilitiesScore = contextKeywords.length > 0
    ? Math.round(40 + (foundContext / contextKeywords.length) * 60)
    : Math.round(skillsMatchScore * 0.8 + 10);

  const hasEducation = (safeResume.education || []).length > 0;
  const degreeRequired = /(bachelor|master|degree|b\.?s\.?|m\.?s\.?|phd|doctorate)/i.test(text);
  const educationScore = hasEducation ? 100 : degreeRequired ? 45 : 70;

  // Overall Weighted Score
  const totalMatchScore = Math.round(
    skillsMatchScore * weights.requiredSkills +
    experienceScore * weights.experience +
    keywordsScore * weights.keywords +
    responsibilitiesScore * weights.responsibilities +
    educationScore * weights.education +
    skillsMatchScore * weights.preferredSkills
  );

  // Specific actionable recommendations
  const recommendations = [];

  if (missingRequired.length > 0) {
    recommendations.push(`Add missing required skills (${missingRequired.slice(0, 4).join(', ')}) to your Skills section and reference them in relevant bullets.`);
  }
  if (missingPreferred.length > 0) {
    recommendations.push(`If you have hands-on experience with ${missingPreferred.slice(0, 3).join(', ')}, add these as preferred skills to improve tie-break strength.`);
  }
  if (experienceScore < 75) {
    recommendations.push('Expand your work experience descriptions with outcomes that match the responsibilities in this role.');
  }
  if (educationScore < 60) {
    recommendations.push('This role references a degree requirement that your resume does not show — add relevant education or certifications.');
  }
  if (responsibilitiesScore < 60) {
    recommendations.push(`Mirror the role's language in your bullets${contextKeywords.length ? ` (e.g. ${contextKeywords.slice(0, 3).join(', ')})` : ''}.`);
  }
  recommendations.push('Tailor your professional summary to explicitly reference the key qualifications requested in this role.');

  return {
    jobTitle: extractJobTitle(text),
    company: companyName,
    matchScore: Math.min(100, Math.max(0, totalMatchScore)),
    scoreBreakdown: {
      skills: skillsMatchScore,
      experience: experienceScore,
      keywords: keywordsScore,
      education: educationScore,
      responsibilities: responsibilitiesScore
    },
    requiredSkills: required,
    preferredSkills: preferred,
    matchingSkills: dedupe([...matchedRequired, ...matchedPreferred]),
    missingSkills: dedupe([...missingRequired, ...missingPreferred]),
    missingRequiredSkills: missingRequired,
    missingPreferredSkills: missingPreferred,
    candidateYears,
    yearsRequired,
    recommendations,
    description: text
  };
};
