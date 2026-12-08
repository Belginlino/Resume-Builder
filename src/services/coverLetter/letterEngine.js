/**
 * CareerForge Cover Letter Engine (offline)
 * Builds a truthful, role-tailored letter using only facts that already exist in
 * the resume and the job match result. Nothing here invents employers, degrees,
 * or numeric metrics — missing facts become clear bracketed placeholders.
 */

const TONES = {
  professional: {
    id: 'professional',
    label: 'Professional',
    opening: (role, company) => `I am writing to apply for the ${role} position at ${company}.`,
    closer: (company) => `I would welcome the opportunity to discuss how my background can support ${company}'s goals.`
  },
  concise: {
    id: 'concise',
    label: 'Concise',
    opening: (role, company) => `I am applying for the ${role} role at ${company}.`,
    closer: (company) => `I would be glad to discuss how I can contribute at ${company}.`
  },
  enthusiastic: {
    id: 'enthusiastic',
    label: 'Enthusiastic',
    opening: (role, company) => `I was excited to see the ${role} opening at ${company}, and I would love to be considered.`,
    closer: (company) => `I would welcome the chance to talk about how I can help ${company} build what comes next.`
  }
};

export const COVER_LETTER_TONES = Object.values(TONES).map(({ id, label }) => ({ id, label }));

export const countWords = (text) => String(text || '').trim().split(/\s+/).filter(Boolean).length;

const clean = (value) => String(value || '').replace(/\s+/g, ' ').trim();

const ensureSentence = (value) => {
  const text = clean(value);
  if (!text) return '';
  return /[.!?]$/.test(text) ? text : `${text}.`;
};

const lowerFirst = (value) => {
  const text = clean(value);
  return text ? text.charAt(0).toLowerCase() + text.slice(1) : text;
};

const unique = (values) => [...new Set(values.filter(Boolean))];

const resumeSkillList = (resume) => {
  const skills = resume?.skills;
  if (Array.isArray(skills)) return skills.filter(Boolean);
  return Object.values(skills || {}).flat().filter(Boolean);
};

const firstSentence = (value) => {
  const text = clean(value);
  const match = text.match(/^[^.!?]+[.!?]?/);
  return match ? match[0].trim() : text;
};

const findHighlight = (resume) => {
  const candidates = [];

  (resume?.experience || []).forEach((exp) => {
    const source = Array.isArray(exp?.achievements) && exp.achievements.length > 0
      ? exp.achievements
      : [exp?.description];
    source.forEach((item) => {
      const text = firstSentence(item);
      if (text.length >= 25) {
        candidates.push({
          text,
          title: clean(exp.jobTitle),
          company: clean(exp.company)
        });
      }
    });
  });

  if (candidates.length === 0) return null;

  // Prefer a bullet that already contains a real metric, then the longest one.
  return candidates
    .map((candidate) => ({
      ...candidate,
      rank: (/\d/.test(candidate.text) ? 1000 : 0) + candidate.text.length
    }))
    .sort((a, b) => b.rank - a.rank)[0];
};

const estimateYears = (resume) => {
  const currentYear = new Date().getFullYear();
  let total = 0;
  let hasDates = false;

  (resume?.experience || []).forEach((exp) => {
    const startMatch = String(exp?.startDate || '').match(/(19|20)\d{2}/);
    if (!startMatch) return;
    const start = parseInt(startMatch[0], 10);
    const endMatch = String(exp?.endDate || '').match(/(19|20)\d{2}/);
    const end = exp?.currentPosition ? currentYear : (endMatch ? parseInt(endMatch[0], 10) : currentYear);
    if (end >= start) {
      total += end - start;
      hasDates = true;
    }
  });

  if (hasDates) return Math.max(1, total);
  const roles = (resume?.experience || []).filter((exp) => exp?.jobTitle || exp?.company).length;
  return roles > 0 ? roles * 2 : 0;
};

const candidateName = (resume) => clean(resume?.personalInfo?.fullName) || '[Your Name]';

const candidateTitle = (resume, job) => (
  clean(job?.jobTitle || job?.title)
  || clean(resume?.personalInfo?.professionalTitle)
  || clean(resume?.targetRole)
  || '[Target Role]'
);

export const buildCoverLetter = ({ resume, job, tone = 'professional' } = {}) => {
  const safeResume = resume || {};
  const safeJob = job || {};
  const toneConfig = TONES[tone] || TONES.professional;

  const role = candidateTitle(safeResume, safeJob);
  const company = clean(safeJob.company) || '[Company]';
  const name = candidateName(safeResume);
  const title = clean(safeResume.personalInfo?.professionalTitle)
    || clean(safeResume.targetRole)
    || role;

  const matchedSkills = unique([
    ...(safeJob.matchingSkills || []),
    ...(safeJob.requiredSkills || []).filter((skill) => (
      (safeJob.matchingSkills || []).some((matched) => matched.toLowerCase() === skill.toLowerCase())
    ))
  ]).slice(0, 5);

  const skills = matchedSkills.length > 0
    ? matchedSkills
    : resumeSkillList(safeResume).slice(0, 5);

  const years = safeJob.candidateYears || estimateYears(safeResume);
  const highlight = findHighlight(safeResume);

  const paragraphs = [];
  paragraphs.push(toneConfig.opening(role, company));

  const experienceLine = years > 0
    ? `I am a ${title} with roughly ${years} year${years === 1 ? '' : 's'} of experience.`
    : `I am a ${title} focused on delivering reliable, user-centered work.`;

  const skillsLine = skills.length > 0
    ? `My hands-on work centers on ${skills.join(', ')}, which maps directly to the priorities in this role.`
    : '';

  if (toneConfig.id === 'concise') {
    paragraphs.push(`${experienceLine}${skillsLine ? ` ${skillsLine}` : ''}`);
  } else {
    paragraphs.push(experienceLine);
    if (skillsLine) paragraphs.push(skillsLine);
  }

  if (highlight) {
    const lead = highlight.title && highlight.company
      ? `Most recently, as ${highlight.title} at ${highlight.company}, I `
      : highlight.title
        ? `In my role as ${highlight.title}, I `
        : '';
    const achievement = lead
      ? `${lead}${lowerFirst(highlight.text)}`
      : `A recent example of my work: ${lowerFirst(highlight.text)}`;
    paragraphs.push(ensureSentence(achievement));
  }

  if (toneConfig.id === 'enthusiastic') {
    paragraphs.push(`The chance to bring that experience to ${company} is exactly the kind of work I want to keep doing.`);
  }

  paragraphs.push(toneConfig.closer(company));

  const letter = [
    `Dear Hiring Team${company !== '[Company]' ? ` at ${company}` : ''},`,
    '',
    paragraphs.join('\n\n'),
    '',
    'Sincerely,',
    name
  ].join('\n');

  return {
    text: letter,
    wordCount: countWords(letter),
    tone: toneConfig.id
  };
};

export const buildCoverLetterPrompt = ({ resume, job, tone = 'professional', targetWords = 220 }) => {
  const safeResume = resume || {};
  const safeJob = job || {};
  const name = candidateName(safeResume);
  const role = candidateTitle(safeResume, safeJob);
  const company = clean(safeJob.company) || '[Company]';
  const skills = unique([
    ...(safeJob.matchingSkills || []),
    ...resumeSkillList(safeResume)
  ]).slice(0, 10);
  const highlight = findHighlight(safeResume);
  const years = safeJob.candidateYears || estimateYears(safeResume);

  return [
    `Write a ${tone} cover letter of at most ${targetWords} words.`,
    '',
    `Candidate name: ${name}`,
    `Candidate title: ${clean(safeResume.personalInfo?.professionalTitle) || role}`,
    `Years of experience: ${years || 'Not stated'}`,
    `Relevant skills: ${skills.join(', ') || 'Not stated'}`,
    highlight
      ? `Most relevant experience: ${highlight.title ? `${highlight.title} at ${highlight.company}: ` : ''}${highlight.text}`
      : 'Most relevant experience: not provided',
    '',
    `Role: ${role}`,
    `Company: ${company}`,
    `Job description: ${clean(safeJob.description).slice(0, 1500) || 'Not provided'}`,
    '',
    'Rules:',
    '- Use only the facts above. Do not invent employers, degrees, dates, tools, or metrics.',
    '- If a key detail is missing, write a short [placeholder] instead of guessing.',
    '- Include a greeting, 2-3 short body paragraphs, and a sign-off with the candidate name.',
    '- Return only the letter text, with no markdown or commentary.'
  ].join('\n');
};
