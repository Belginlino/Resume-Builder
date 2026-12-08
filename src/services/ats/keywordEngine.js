/**
 * CareerForge Keyword Engine
 * Shared skill/keyword extraction used by both the ATS analyzer and the job
 * matcher so both tools report consistent numbers.
 *
 * Key behaviours:
 * - Synonym + alias normalisation ("React.js" / "ReactJS" -> React)
 * - Word-boundary matching so "Java" never matches inside "JavaScript"
 * - Required vs preferred/nice-to-have detection from job descriptions
 * - Multi-word skills ("REST APIs", "GitHub Actions", "Machine Learning")
 */

export const SKILL_CATALOG = [
  // Languages
  { name: 'JavaScript', bucket: 'programming', aliases: ['javascript', 'js', 'es6', 'ecmascript'] },
  { name: 'TypeScript', bucket: 'programming', aliases: ['typescript', 'ts'] },
  { name: 'Python', bucket: 'programming', aliases: ['python', 'py'] },
  { name: 'Java', bucket: 'programming', aliases: ['java'] },
  { name: 'C++', bucket: 'programming', aliases: ['c++', 'cpp'] },
  { name: 'C#', bucket: 'programming', aliases: ['c#', 'csharp'] },
  { name: 'Go', bucket: 'programming', aliases: ['golang', 'go'] },
  { name: 'Ruby', bucket: 'programming', aliases: ['ruby'] },
  { name: 'PHP', bucket: 'programming', aliases: ['php'] },
  { name: 'Swift', bucket: 'programming', aliases: ['swift'] },
  { name: 'Kotlin', bucket: 'programming', aliases: ['kotlin'] },
  { name: 'Rust', bucket: 'programming', aliases: ['rust'] },
  { name: 'Scala', bucket: 'programming', aliases: ['scala'] },
  { name: 'SQL', bucket: 'programming', aliases: ['sql'] },
  { name: 'HTML', bucket: 'programming', aliases: ['html', 'html5'] },
  { name: 'CSS', bucket: 'programming', aliases: ['css', 'css3'] },

  // Frameworks & libraries
  { name: 'React', bucket: 'frameworks', aliases: ['react', 'react.js', 'reactjs'] },
  { name: 'Next.js', bucket: 'frameworks', aliases: ['next.js', 'nextjs', 'next js'] },
  { name: 'Vue.js', bucket: 'frameworks', aliases: ['vue', 'vue.js', 'vuejs'] },
  { name: 'Angular', bucket: 'frameworks', aliases: ['angular', 'angularjs'] },
  { name: 'Svelte', bucket: 'frameworks', aliases: ['svelte', 'sveltekit'] },
  { name: 'Node.js', bucket: 'frameworks', aliases: ['node.js', 'nodejs', 'node js', 'node'] },
  { name: 'Express', bucket: 'frameworks', aliases: ['express', 'express.js', 'expressjs'] },
  { name: 'Django', bucket: 'frameworks', aliases: ['django'] },
  { name: 'Flask', bucket: 'frameworks', aliases: ['flask'] },
  { name: 'Spring Boot', bucket: 'frameworks', aliases: ['spring boot', 'springboot'] },
  { name: '.NET', bucket: 'frameworks', aliases: ['.net', 'dotnet', 'asp.net'] },
  { name: 'Laravel', bucket: 'frameworks', aliases: ['laravel'] },
  { name: 'Ruby on Rails', bucket: 'frameworks', aliases: ['ruby on rails', 'rails'] },
  { name: 'Tailwind CSS', bucket: 'frameworks', aliases: ['tailwind', 'tailwind css', 'tailwindcss'] },
  { name: 'Bootstrap', bucket: 'frameworks', aliases: ['bootstrap'] },
  { name: 'Redux', bucket: 'frameworks', aliases: ['redux', 'redux toolkit'] },
  { name: 'GraphQL', bucket: 'frameworks', aliases: ['graphql', 'apollo'] },
  { name: 'REST APIs', bucket: 'frameworks', aliases: ['rest api', 'rest apis', 'restful', 'rest'] },
  { name: 'gRPC', bucket: 'frameworks', aliases: ['grpc'] },
  { name: 'React Native', bucket: 'frameworks', aliases: ['react native'] },
  { name: 'Flutter', bucket: 'frameworks', aliases: ['flutter'] },
  { name: 'jQuery', bucket: 'frameworks', aliases: ['jquery'] },

  // Tools, cloud & data
  { name: 'Git', bucket: 'tools', aliases: ['git'] },
  { name: 'GitHub', bucket: 'tools', aliases: ['github'] },
  { name: 'GitLab', bucket: 'tools', aliases: ['gitlab'] },
  { name: 'Docker', bucket: 'tools', aliases: ['docker', 'containerization'] },
  { name: 'Kubernetes', bucket: 'tools', aliases: ['kubernetes', 'k8s'] },
  { name: 'Terraform', bucket: 'tools', aliases: ['terraform'] },
  { name: 'Jenkins', bucket: 'tools', aliases: ['jenkins'] },
  { name: 'GitHub Actions', bucket: 'tools', aliases: ['github actions'] },
  { name: 'CI/CD', bucket: 'tools', aliases: ['ci/cd', 'cicd', 'continuous integration', 'continuous delivery'] },
  { name: 'AWS', bucket: 'tools', aliases: ['aws', 'amazon web services'] },
  { name: 'Azure', bucket: 'tools', aliases: ['azure', 'microsoft azure'] },
  { name: 'GCP', bucket: 'tools', aliases: ['gcp', 'google cloud'] },
  { name: 'Firebase', bucket: 'tools', aliases: ['firebase'] },
  { name: 'PostgreSQL', bucket: 'tools', aliases: ['postgresql', 'postgres'] },
  { name: 'MySQL', bucket: 'tools', aliases: ['mysql'] },
  { name: 'MongoDB', bucket: 'tools', aliases: ['mongodb', 'mongo'] },
  { name: 'Redis', bucket: 'tools', aliases: ['redis'] },
  { name: 'SQLite', bucket: 'tools', aliases: ['sqlite'] },
  { name: 'DynamoDB', bucket: 'tools', aliases: ['dynamodb'] },
  { name: 'Elasticsearch', bucket: 'tools', aliases: ['elasticsearch', 'elastic search'] },
  { name: 'Linux', bucket: 'tools', aliases: ['linux', 'unix'] },
  { name: 'Nginx', bucket: 'tools', aliases: ['nginx'] },
  { name: 'Webpack', bucket: 'tools', aliases: ['webpack'] },
  { name: 'Vite', bucket: 'tools', aliases: ['vite'] },
  { name: 'Jira', bucket: 'tools', aliases: ['jira'] },
  { name: 'Figma', bucket: 'tools', aliases: ['figma'] },
  { name: 'Postman', bucket: 'tools', aliases: ['postman'] },
  { name: 'Grafana', bucket: 'tools', aliases: ['grafana'] },
  { name: 'Kafka', bucket: 'tools', aliases: ['kafka', 'apache kafka'] },
  { name: 'Microservices', bucket: 'tools', aliases: ['microservices', 'micro-services'] },
  { name: 'WebSockets', bucket: 'tools', aliases: ['websocket', 'websockets'] },
  { name: 'Pandas', bucket: 'tools', aliases: ['pandas'] },
  { name: 'NumPy', bucket: 'tools', aliases: ['numpy'] },
  { name: 'TensorFlow', bucket: 'tools', aliases: ['tensorflow'] },
  { name: 'PyTorch', bucket: 'tools', aliases: ['pytorch'] },
  { name: 'Machine Learning', bucket: 'tools', aliases: ['machine learning'] },
  { name: 'Power BI', bucket: 'tools', aliases: ['power bi', 'powerbi'] },
  { name: 'Tableau', bucket: 'tools', aliases: ['tableau'] },

  // Testing
  { name: 'Jest', bucket: 'tools', aliases: ['jest'] },
  { name: 'Cypress', bucket: 'tools', aliases: ['cypress'] },
  { name: 'Playwright', bucket: 'tools', aliases: ['playwright'] },
  { name: 'Vitest', bucket: 'tools', aliases: ['vitest'] },
  { name: 'Mocha', bucket: 'tools', aliases: ['mocha'] },
  { name: 'Selenium', bucket: 'tools', aliases: ['selenium'] },
  { name: 'JUnit', bucket: 'tools', aliases: ['junit'] },
  { name: 'pytest', bucket: 'tools', aliases: ['pytest'] },
  { name: 'Test Automation', bucket: 'tools', aliases: ['test automation', 'testing', 'unit testing', 'automated testing'] },
  { name: 'TDD', bucket: 'tools', aliases: ['tdd', 'test-driven development'] },

  // Soft skills
  { name: 'Agile', bucket: 'softSkills', aliases: ['agile', 'agile methodologies'] },
  { name: 'Scrum', bucket: 'softSkills', aliases: ['scrum'] },
  { name: 'Kanban', bucket: 'softSkills', aliases: ['kanban'] },
  { name: 'Leadership', bucket: 'softSkills', aliases: ['leadership', 'led teams', 'team lead'] },
  { name: 'Communication', bucket: 'softSkills', aliases: ['communication'] },
  { name: 'Problem Solving', bucket: 'softSkills', aliases: ['problem solving', 'problem-solving'] },
  { name: 'Mentoring', bucket: 'softSkills', aliases: ['mentoring', 'mentorship'] },
  { name: 'Collaboration', bucket: 'softSkills', aliases: ['collaboration', 'cross-functional'] },
  { name: 'Stakeholder Management', bucket: 'softSkills', aliases: ['stakeholder management', 'stakeholders'] },
  { name: 'Project Management', bucket: 'softSkills', aliases: ['project management'] }
];

// Used when no job description is supplied, so the analyzer can still give a
// meaningful "general coverage" reading. These are common modern dev roles.
export const DEFAULT_KEYWORD_TARGETS = [
  'React', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'Git',
  'REST APIs', 'Test Automation', 'Docker', 'AWS', 'CI/CD', 'Agile'
];

const CATALOG_BY_NAME = new Map(
  SKILL_CATALOG.map((skill) => [skill.name.toLowerCase(), skill])
);

const ALIAS_TO_SKILL = new Map();
SKILL_CATALOG.forEach((skill) => {
  skill.aliases.forEach((alias) => ALIAS_TO_SKILL.set(alias.toLowerCase(), skill.name));
  ALIAS_TO_SKILL.set(skill.name.toLowerCase(), skill.name);
});

const REGEX_CACHE = new Map();

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const aliasPattern = (alias) => {
  if (!REGEX_CACHE.has(alias)) {
    // (?<!...) / (?!...) keep "Java" from matching "JavaScript" and
    // "Go" from matching "Google".
    REGEX_CACHE.set(alias, new RegExp(`(?<![a-z0-9])${escapeRegex(alias)}(?![a-z0-9])`, 'gi'));
  }
  return REGEX_CACHE.get(alias);
};

const getAliases = (skillOrName) => {
  const key = String(skillOrName || '').toLowerCase();
  const entry = CATALOG_BY_NAME.get(key);
  return entry ? entry.aliases : [key];
};

export const canonicalSkillName = (skillOrName) => {
  const key = String(skillOrName || '').toLowerCase();
  return ALIAS_TO_SKILL.get(key) || String(skillOrName || '').trim();
};

export const bucketForSkill = (skillOrName) => {
  const entry = CATALOG_BY_NAME.get(canonicalSkillName(skillOrName).toLowerCase());
  return entry ? entry.bucket : 'tools';
};

/** Returns { found, count } for a skill (canonical name or alias). */
export const findSkillInText = (text, skillOrName) => {
  const value = String(text || '');
  if (!value.trim()) return { found: false, count: 0 };

  let count = 0;
  getAliases(skillOrName).forEach((alias) => {
    const matches = value.match(aliasPattern(alias));
    if (matches) count += matches.length;
  });

  return { found: count > 0, count };
};

/** Returns canonical skill names found anywhere in the text. */
export const extractSkills = (text) => {
  const value = String(text || '');
  if (!value.trim()) return [];
  return SKILL_CATALOG
    .filter((skill) => findSkillInText(value, skill.name).found)
    .map((skill) => skill.name);
};

const STOPWORDS = new Set(`
a an the and or but if then than so to of in on at for with from by as is are was were be been being
have has had do does did will would should could can may might must shall this that these those we you
they he she it our your their my me us them who whom which what when where why how all any both each few
more most other some such no nor not only own same too very just also including include includes work
working works role roles position positions team teams candidate candidates experience experienced years
year strong excellent good great ability able skills skill knowledge understanding familiarity plus preferred
required requirement requirements responsibilities responsibility qualifications qualification benefits company
job opportunity environment fast paced pace etc using use used build building builds develop developing
development design designing designs create creating maintain maintaining support supporting help ensure
ensuring contribute contributing collaborate collaborating collaboration drive driving deliver delivering
manage managing lead leading new well like across within into about over under between per via eg ie
apply applying join looking seeking ideal successful motivated passionate proven demonstrated solid
deep broad hands-on end-to-end day-to-day high-level self starter remote hybrid onsite office salary
equity health dental vision insurance paid time off please contact email resume apply today
`.split(/\s+/).filter(Boolean));

/**
 * Splits a job description into required and preferred skills by tracking
 * "Requirements" vs "Nice to have" style section headings.
 */
export const extractJobRequirements = (jobDescription = '') => {
  const text = String(jobDescription || '');
  const requiredSkills = new Set();
  const preferredSkills = new Set();

  if (!text.trim()) {
    return { requiredSkills: [], preferredSkills: [], contextKeywords: [] };
  }

  const PREFERRED_HEADING = /(nice[\s-]?to[\s-]?have|preferred qualifications?|preferred skills?|bonus points?|good to have|desired skills?)/i;
  const REQUIRED_HEADING = /(required|requirements?|must[\s-]?have|minimum qualifications?|basic qualifications?|what you.?ll need|qualifications)/i;

  let mode = 'required';

  text.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    // Only treat short lines as headings so a sentence mentioning "preferred"
    // does not flip the mode for the whole document.
    if (trimmed.length < 90) {
      if (PREFERRED_HEADING.test(trimmed)) mode = 'preferred';
      else if (REQUIRED_HEADING.test(trimmed)) mode = 'required';
    }

    extractSkills(trimmed).forEach((skill) => {
      if (mode === 'preferred') preferredSkills.add(skill);
      else requiredSkills.add(skill);
    });
  });

  // A skill demanded as required always outranks a preferred mention.
  preferredSkills.forEach((skill) => {
    if (requiredSkills.has(skill)) preferredSkills.delete(skill);
  });

  return {
    requiredSkills: [...requiredSkills],
    preferredSkills: [...preferredSkills],
    contextKeywords: extractContextKeywords(text)
  };
};

/** Frequent non-skill terms from the JD (domain words like "observability"). */
export const extractContextKeywords = (text) => {
  const value = String(text || '');
  if (!value.trim()) return [];

  const matches = value.match(/\b[A-Za-z][A-Za-z0-9.+#/-]{2,}\b/g) || [];
  const frequency = new Map();

  matches.forEach((word) => {
    const normalized = word.toLowerCase();
    if (normalized.length < 4) return;
    if (STOPWORDS.has(normalized)) return;
    if (ALIAS_TO_SKILL.has(normalized)) return;
    frequency.set(normalized, (frequency.get(normalized) || 0) + 1);
  });

  return [...frequency.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, 8)
    .map(([word]) => word);
};

/**
 * Scores keyword coverage for a resume text against a job description (or the
 * default target set). Required skills weigh three times preferred skills.
 */
export const analyzeKeywordCoverage = (resumeText, jobDescription = '') => {
  const hasJobDescription = Boolean(String(jobDescription || '').trim());
  const requirements = hasJobDescription
    ? extractJobRequirements(jobDescription)
    : { requiredSkills: DEFAULT_KEYWORD_TARGETS, preferredSkills: [], contextKeywords: [] };

  const required = requirements.requiredSkills;
  const preferred = requirements.preferredSkills;

  const evaluate = (skill, priority) => {
    const { found, count } = findSkillInText(resumeText, skill);
    return {
      keyword: skill,
      status: found ? 'found' : 'missing',
      count,
      priority,
      type: 'skill'
    };
  };

  const requiredEntries = required.map((skill) => evaluate(skill, 'required'));
  const preferredEntries = preferred.map((skill) => evaluate(skill, 'preferred'));
  const contextEntries = (requirements.contextKeywords || []).map((keyword) => {
    const found = String(resumeText || '').toLowerCase().includes(keyword);
    return { keyword, status: found ? 'found' : 'missing', count: found ? 1 : 0, priority: 'context', type: 'keyword' };
  });

  const requiredFound = requiredEntries.filter((item) => item.status === 'found').length;
  const preferredFound = preferredEntries.filter((item) => item.status === 'found').length;

  const requiredWeight = required.length * 3;
  const preferredWeight = preferred.length;
  const totalWeight = requiredWeight + preferredWeight;

  let score = 0;
  if (totalWeight > 0) {
    score = Math.round(((requiredFound * 3 + preferredFound) / totalWeight) * 100);
  }

  return {
    score,
    distribution: [...requiredEntries, ...preferredEntries, ...contextEntries],
    required,
    preferred,
    requiredFound,
    preferredFound,
    requiredMissing: requiredEntries.filter((item) => item.status === 'missing').map((item) => item.keyword),
    preferredMissing: preferredEntries.filter((item) => item.status === 'missing').map((item) => item.keyword),
    contextMissing: contextEntries.filter((item) => item.status === 'missing').map((item) => item.keyword)
  };
};
