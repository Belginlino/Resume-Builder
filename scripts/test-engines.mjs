/**
 * CareerForge engine smoke tests (no test framework needed).
 * Run with: npm test
 *
 * Covers the pure logic layers: keyword matching, ATS scoring, job matching,
 * cover-letter generation, and the AI service's offline fallback behavior.
 */

import { findSkillInText, extractJobRequirements, bucketForSkill } from '../src/services/ats/keywordEngine.js';
import { analyzeResumeATS } from '../src/services/ats/atsEngine.js';
import { calculateJobMatch } from '../src/services/jobMatcher/matchingEngine.js';
import { buildCoverLetter } from '../src/services/coverLetter/letterEngine.js';
import { aiService } from '../src/services/aiService.js';
import { buildOpenAIRequest, buildGeminiRequest, parseOpenAIResponse, parseGeminiResponse } from '../src/services/ai/providers.js';
import { demoResumes, demoJobs } from '../src/data/demoData.js';

let failures = 0;

const check = (name, condition, detail = '') => {
  if (condition) {
    console.log(`  PASS  ${name}`);
  } else {
    failures += 1;
    console.log(`  FAIL  ${name}${detail ? ` — ${detail}` : ''}`);
  }
};

console.log('\nKeyword engine');
check('Java is not matched inside "JavaScript"', findSkillInText('I write JavaScript daily', 'Java').found === false);
check('JavaScript matches "JavaScript"', findSkillInText('I write JavaScript daily', 'JavaScript').found === true);
check('Go is not matched inside "Google"', findSkillInText('Worked at Google on cloud infra', 'Go').found === false);
check('Go matches standalone "Go"', findSkillInText('Built services in Go', 'Go').found === true);
check('JS alias resolves to JavaScript', findSkillInText('Strong JS skills', 'JavaScript').found === true);

const reqs = extractJobRequirements('Requirements:\n- React\n- TypeScript\nNice to have:\n- Kubernetes');
check('required skills extracted', reqs.requiredSkills.includes('React') && reqs.requiredSkills.includes('TypeScript'), JSON.stringify(reqs.requiredSkills));
check('preferred skills separated', reqs.preferredSkills.includes('Kubernetes'), JSON.stringify(reqs.preferredSkills));
check('bucketForSkill(GraphQL) is frameworks', bucketForSkill('GraphQL') === 'frameworks');
check('bucketForSkill(Docker) is tools', bucketForSkill('Docker') === 'tools');

console.log('\nATS engine');
const emptyScore = analyzeResumeATS({}).atsScore;
check('empty resume scores low', emptyScore < 40, `got ${emptyScore}`);

const demoScore = analyzeResumeATS(demoResumes[0]).atsScore;
check('demo resume scores high without JD', demoScore >= 75, `got ${demoScore}`);

const withJd = analyzeResumeATS(
  demoResumes[0],
  'Requirements:\n- React\n- GraphQL\n- AWS\nNice to have:\n- Kubernetes'
);
check('demo + JD produces a score', typeof withJd.atsScore === 'number' && withJd.atsScore > 0, `got ${withJd.atsScore}`);
check('keyword coverage lists found/missing required skills',
  withJd.keywordCoverage?.hasJobDescription === true
  && withJd.keywordCoverage.requiredFound >= 1
  && Array.isArray(withJd.keywordCoverage.requiredMissing),
  JSON.stringify(withJd.keywordCoverage));

console.log('\nJob matching');
const match = calculateJobMatch(
  demoResumes[0],
  'Requirements:\n- React\n- GraphQL\nNice to have:\n- Kubernetes\n\n5+ years of experience!',
  'Acme'
);
check('match score in range', match.matchScore >= 0 && match.matchScore <= 100, `got ${match.matchScore}`);
check('GraphQL reported missing', match.missingRequiredSkills.includes('GraphQL'), JSON.stringify(match.missingRequiredSkills));
check('React reported matched', match.matchingSkills.includes('React'));
check('years required parsed', match.yearsRequired === 5, `got ${match.yearsRequired}`);

const demoMatch = calculateJobMatch(demoResumes[0], demoJobs[0].description, demoJobs[0].company);
check('demo job title is a short phrase, not a sentence', demoMatch.jobTitle.length <= 60 && !/we are looking/i.test(demoMatch.jobTitle), demoMatch.jobTitle);

console.log('\nCover letter');
const emptyLetter = buildCoverLetter({ resume: {}, job: {}, tone: 'professional' }).text;
check('empty resume letter uses placeholders', emptyLetter.includes('[Target Role]') && emptyLetter.includes('[Your Name]'));
check('empty resume letter invents no numbers', !/\d/.test(emptyLetter));

const demoLetter = buildCoverLetter({
  resume: demoResumes[0],
  job: { ...demoJobs[0], jobTitle: demoJobs[0].title, matchingSkills: ['React', 'TypeScript'], candidateYears: 7 },
  tone: 'professional'
});
check('demo letter signs the candidate name', demoLetter.text.includes('Alex Morgan'));
check('demo letter contains no fabricated template metrics', !/reduced bundle latency by over 40%/.test(demoLetter.text));

console.log('\nAI service (offline)');
const status = aiService.getStatus();
check('no live provider configured in tests', status.live === false && status.provider === 'offline');

const improved = await aiService.improveText({ text: '', action: 'add_impact', jobTitle: 'Backend Engineer', company: 'Acme' });
check('offline improveText returns text', typeof improved.improvedText === 'string' && improved.improvedText.length > 10);
check('offline improveText reports offline provider', improved.provider === 'offline');
check('offline template invents no metrics', !/\d/.test(improved.improvedText), improved.improvedText);

const summary = await aiService.generateSummary({ title: 'React Developer', experienceYears: '6+', topSkills: ['React'] });
check('offline summary generated', summary.text.includes('React Developer') && summary.provider === 'offline');

console.log('\nAI providers');
const openaiReq = buildOpenAIRequest({ baseUrl: 'https://api.openai.com/v1/', apiKey: 'sk-test', model: 'gpt-4o-mini', system: 's', user: 'u' });
check('OpenAI URL normalized', openaiReq.url === 'https://api.openai.com/v1/chat/completions', openaiReq.url);
check('OpenAI response parsed', parseOpenAIResponse({ choices: [{ message: { content: '  hi ' } }] }) === 'hi');

const geminiReq = buildGeminiRequest({ baseUrl: 'https://generativelanguage.googleapis.com/v1beta/', apiKey: 'k', model: 'models/gemini-2.5-flash', system: 's', user: 'u' });
check('Gemini URL built', geminiReq.url.includes('/models/gemini-2.5-flash:generateContent'), geminiReq.url);
check('Gemini response parsed', parseGeminiResponse({ candidates: [{ content: { parts: [{ text: 'a' }, { text: 'b' }] } }] }) === 'ab');

console.log(failures === 0 ? '\nAll checks passed.' : `\n${failures} check(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
