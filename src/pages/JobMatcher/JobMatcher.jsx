import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Cpu, 
  CheckCircle2, 
  AlertCircle, 
  Building, 
  Sparkles, 
  Plus, 
  RefreshCw,
  Edit3,
  Copy,
  Check,
  Download
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { demoJobs, demoResumes } from '../../data/demoData';
import { bucketForSkill } from '../../services/ats/keywordEngine';
import { calculateJobMatch } from '../../services/jobMatcher/matchingEngine';
import { aiService } from '../../services/aiService';
import { COVER_LETTER_TONES } from '../../services/coverLetter/letterEngine';

export const JobMatcher = () => {
  const { resumes, activeResume, saveResume, runJobMatch, updateJob, jobs, activeJob, addNotification } = useApp();
  const navigate = useNavigate();

  const [selectedResumeId, setSelectedResumeId] = useState(activeResume?.id || resumes[0]?.id || demoResumes[0]?.id || '');
  const initialJob = activeJob || demoJobs[0];
  const [jobTitle, setJobTitle] = useState(initialJob?.jobTitle || initialJob?.title || '');
  const [companyName, setCompanyName] = useState(initialJob?.company || '');
  const [jobDescriptionText, setJobDescriptionText] = useState(initialJob?.description || '');
  const [matching, setMatching] = useState(false);
  const [matchResult, setMatchResult] = useState(initialJob);
  const [tailoredText, setTailoredText] = useState('');
  const [generatingTailored, setGeneratingTailored] = useState(false);
  const [copied, setCopied] = useState(false);
  const [letterTone, setLetterTone] = useState('professional');
  const [letterMeta, setLetterMeta] = useState(null);

  const handleMatchSubmit = async (e) => {
    e.preventDefault();
    if (!jobDescriptionText.trim()) return;

    setMatching(true);
    try {
      const targetResume = resumes.find(r => r.id === selectedResumeId) || activeResume || demoResumes[0];
      const result = await runJobMatch(targetResume, jobDescriptionText, companyName || 'Target Company');
      setMatchResult(result);
    } catch (err) {
      addNotification('Error calculating job match.', 'error');
    } finally {
      setMatching(false);
    }
  };

  // Load sample job posting
  const handleLoadSampleJob = () => {
    const sample = demoJobs[0];
    setJobTitle(sample.title);
    setCompanyName(sample.company);
    setJobDescriptionText(sample.description);
    setMatchResult(sample);
    addNotification('Loaded sample job posting', 'info');
  };

  const jobData = matchResult || activeJob;

  // Add missing skills to active resume and recalculate match
  const handleAddMissingSkills = async (skillsToAdd) => {
    const targetResume = resumes.find(r => r.id === selectedResumeId) || activeResume || demoResumes[0];
    if (!targetResume) return;

    const currentSkills = targetResume.skills || {};
    let updatedSkills;

    if (Array.isArray(currentSkills)) {
      updatedSkills = [...new Set([...currentSkills, ...skillsToAdd])];
    } else {
      const base = {
        programming: [],
        frameworks: [],
        tools: [],
        softSkills: [],
        ...currentSkills
      };
      ['programming', 'frameworks', 'tools', 'softSkills'].forEach((key) => {
        base[key] = Array.isArray(base[key]) ? [...base[key]] : [];
      });

      skillsToAdd.forEach((skill) => {
        const bucket = bucketForSkill(skill);
        const exists = base[bucket].some((existing) => String(existing).toLowerCase() === String(skill).toLowerCase());
        if (!exists) base[bucket].push(skill);
      });

      updatedSkills = base;
    }

    try {
      const updatedResume = {
        ...targetResume,
        skills: updatedSkills
      };
      await saveResume(updatedResume);

      // Re-run job match calculation to update UI state in real-time
      if (jobDescriptionText.trim()) {
        const isTracked = jobData?.id && jobs.some(job => job.id === jobData.id);
        if (isTracked) {
          // Keep the existing tracker entry instead of creating a duplicate.
          const rescored = calculateJobMatch(updatedResume, jobDescriptionText, companyName || 'Target Company');
          const updated = await updateJob(jobData.id, rescored);
          setMatchResult(updated || { ...jobData, ...rescored });
        } else {
          const newResult = await runJobMatch(updatedResume, jobDescriptionText, companyName || 'Target Company');
          setMatchResult(newResult);
        }
      }

      addNotification(`Added ${skillsToAdd.length} skill${skillsToAdd.length === 1 ? '' : 's'} to resume and updated match score!`, 'success');
    } catch (e) {
      addNotification('Failed to update skills on resume', 'error');
    }
  };

  // Generate a truthful, role-tailored cover letter
  const handleGenerateTailoredPitch = async () => {
    setGeneratingTailored(true);
    try {
      const targetResume = resumes.find(r => r.id === selectedResumeId) || activeResume || demoResumes[0];
      const jobContext = {
        ...(jobData || {}),
        jobTitle: jobTitle || jobData?.jobTitle || jobData?.title || 'Target Role',
        company: companyName || jobData?.company || 'Target Company',
        description: jobDescriptionText || jobData?.description || ''
      };

      const result = await aiService.generateCoverLetter({
        resume: targetResume,
        job: jobContext,
        tone: letterTone
      });

      setTailoredText(result.text);
      setLetterMeta(result);
      addNotification(result.tip || 'Generated tailored application letter', 'success');
      if (result.warning) addNotification(result.warning, 'info');
    } catch (err) {
      addNotification(`Could not generate the letter: ${err.message}`, 'error');
    } finally {
      setGeneratingTailored(false);
    }
  };

  const handleDownloadLetter = () => {
    if (!tailoredText) return;
    const slug = (value) => String(value || '').replace(/[^a-z0-9]+/gi, '_').replace(/^_+|_+$/g, '');
    const fileName = `Cover_Letter_${slug(companyName || 'Company')}_${slug(jobTitle || 'Role')}.txt`;
    const blob = new Blob([tailoredText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    addNotification('Cover letter downloaded as a text file', 'info');
  };

  return (
    <div className="space-y-8 pb-16">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
          Job Description Matcher & Keyword Gap Analysis
        </h1>
        <p className="text-xs text-neutral-500 mt-1">
          Compare your resume against target job postings to calculate match scores, detect missing skills, and tailor your profile.
        </p>
      </div>

      {/* Input Form */}
      <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Target Role Parameters</span>
          <button
            type="button"
            onClick={handleLoadSampleJob}
            className="text-xs text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white font-medium flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Load Sample Job (Stripe)</span>
          </button>
        </div>

        <form onSubmit={handleMatchSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Select Resume to Match
              </label>
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white font-medium"
              >
                {resumes.map(r => (
                  <option key={r.id} value={r.id}>{r.name} ({r.targetRole || 'General'})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Target Role Title
              </label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="Senior Frontend Engineer"
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Company Name
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Stripe, Vercel, Google, etc."
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              Job Description Text
            </label>
            <textarea
              rows={5}
              required
              value={jobDescriptionText}
              onChange={(e) => setJobDescriptionText(e.target.value)}
              placeholder="Paste the full job posting description here..."
              className="w-full p-3 border border-neutral-300 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={matching}
              className="px-5 py-2.5 bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 rounded-lg text-xs font-medium hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors flex items-center gap-2 disabled:opacity-60"
            >
              <Cpu className="w-4 h-4" />
              <span>{matching ? 'Calculating match...' : 'Calculate job match'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate(`/resume-builder/${selectedResumeId}`)}
              className="px-4 py-2.5 bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 rounded-lg text-xs font-medium hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors flex items-center gap-2"
            >
              <Edit3 className="w-4 h-4" />
              <span>Open in builder</span>
            </button>
          </div>
        </form>
      </div>

      {/* Match Result Display */}
      {jobData && (
        <div className="space-y-6">
          
          {/* Main Score Banner */}
          <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-1 text-center lg:text-left">
              <div className="flex items-center justify-center lg:justify-start gap-2">
                <Building className="w-4 h-4 text-neutral-400 shrink-0" />
                <span className="text-xs font-medium text-neutral-500">{jobData.company || 'Stripe'}</span>
              </div>
              <h2 className="text-xl font-semibold text-neutral-900 dark:text-white">
                {jobData.jobTitle || 'Senior Frontend Engineer'} match report
              </h2>
            </div>

            <div className="flex items-center justify-center gap-4 bg-neutral-50 dark:bg-neutral-800/60 p-4 rounded-xl border border-neutral-200 dark:border-neutral-700 w-full lg:w-auto">
              <div className="text-center">
                <span className="text-3xl sm:text-4xl font-semibold font-mono tabular-nums text-neutral-900 dark:text-white">
                  {jobData.matchScore}%
                </span>
                <span className="block text-[11px] text-neutral-500 font-mono">Weighted match</span>
              </div>
            </div>
          </div>

          {/* Breakdown bars */}
          <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
            <h3 className="text-xs font-medium text-neutral-500">Match category breakdown</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {[
                { label: 'Required Skills (35%)', val: jobData.scoreBreakdown?.skills ?? 0 },
                { label: 'Experience (20%)', val: jobData.scoreBreakdown?.experience ?? 0 },
                { label: 'Keywords (20%)', val: jobData.scoreBreakdown?.keywords ?? 0 },
                { label: 'Responsibilities (15%)', val: jobData.scoreBreakdown?.responsibilities ?? 0 },
                { label: 'Education (5%)', val: jobData.scoreBreakdown?.education ?? 0 },
              ].map((item, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800 space-y-1.5">
                  <div className="flex justify-between text-[11px] font-medium text-neutral-700 dark:text-neutral-300">
                    <span className="truncate">{item.label}</span>
                    <span className="font-mono text-neutral-900 dark:text-white font-semibold">{item.val}%</span>
                  </div>
                  <div className="w-full bg-neutral-200 dark:bg-neutral-700 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-neutral-900 dark:bg-white h-full" style={{ width: `${item.val}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Skills Match Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Matching Skills */}
            <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-600 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>You Match Well On ({(jobData.matchingSkills || []).length})</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {(jobData.matchingSkills || []).length === 0 ? (
                  <p className="text-xs text-neutral-500">No matched skills detected yet — run the match against this job description.</p>
                ) : (
                  (jobData.matchingSkills || []).map((skill, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-300 text-xs font-medium">
                      {skill} ✓
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Missing Skills */}
            <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-600 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  <span>Missing or Weak Skill Areas ({(jobData.missingSkills || []).length})</span>
                </h3>
                {(jobData.missingSkills || []).length > 0 && (
                  <button
                    onClick={() => handleAddMissingSkills(jobData.missingSkills)}
                    className="text-[11px] font-semibold text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add All to Resume</span>
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {(jobData.missingSkills || []).length === 0 ? (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">No missing skills — your resume covers every detected requirement.</p>
                ) : (
                  (jobData.missingSkills || []).map((skill, idx) => {
                    const hasPriorityData = Array.isArray(jobData.missingRequiredSkills);
                    const isRequired = hasPriorityData && jobData.missingRequiredSkills.includes(skill);
                    return (
                      <span key={idx} className="px-2.5 py-1 rounded bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-950 dark:border-rose-800 dark:text-rose-300 text-xs font-medium flex items-center gap-1.5">
                        <span>{skill}</span>
                        {hasPriorityData && (
                          <span className={`text-[9px] uppercase font-bold ${isRequired ? 'text-rose-500' : 'text-amber-600'}`}>
                            {isRequired ? 'Required' : 'Preferred'}
                          </span>
                        )}
                        <button
                          onClick={() => handleAddMissingSkills([skill])}
                          title="Add to resume"
                          className="text-rose-400 hover:text-rose-900 font-bold ml-0.5"
                        >
                          +
                        </button>
                      </span>
                    );
                  })
                )}
              </div>
            </div>

          </div>

          {/* Tailored Cover Letter Generator */}
          <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Application Letter Generator</span>
                </h3>
                <p className="text-xs text-neutral-500">
                  Builds a letter from your real resume facts and this job match. Nothing is invented.
                </p>
              </div>
              <div className="flex items-center gap-2 self-start">
                <select
                  value={letterTone}
                  onChange={(e) => setLetterTone(e.target.value)}
                  className="px-2.5 py-2 border border-neutral-300 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white"
                  aria-label="Letter tone"
                >
                  {COVER_LETTER_TONES.map((tone) => (
                    <option key={tone.id} value={tone.id}>{tone.label}</option>
                  ))}
                </select>
                <button
                  onClick={handleGenerateTailoredPitch}
                  disabled={generatingTailored}
                  className="px-3.5 py-2 bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 rounded-lg text-xs font-semibold hover:bg-neutral-800 flex items-center gap-1.5 shadow-xs disabled:opacity-60"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>{generatingTailored ? 'Generating...' : 'Generate Letter'}</span>
                </button>
              </div>
            </div>

            {tailoredText && (
              <div className="space-y-3 p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-700/60">
                <div className="flex flex-wrap justify-between items-center gap-2 pb-2 border-b border-neutral-200 dark:border-neutral-700 text-xs font-semibold">
                  <div className="flex items-center gap-2">
                    <span>Tailored Cover Letter</span>
                    {letterMeta && (
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                        letterMeta.provider === 'live'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-neutral-200 text-neutral-600 dark:bg-neutral-700 dark:text-neutral-300'
                      }`}>
                        {letterMeta.provider === 'live' ? `Live AI · ${letterMeta.providerLabel}` : 'Offline template'}
                      </span>
                    )}
                    {letterMeta?.wordCount ? (
                      <span className="text-[10px] text-neutral-400 font-normal">{letterMeta.wordCount} words</span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(tailoredText);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                      }}
                      className="text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white flex items-center gap-1"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      onClick={handleDownloadLetter}
                      className="text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download .txt</span>
                    </button>
                  </div>
                </div>
                <pre className="text-xs font-sans text-neutral-800 dark:text-neutral-200 whitespace-pre-wrap leading-relaxed">
                  {tailoredText}
                </pre>
              </div>
            )}
          </div>

          {/* Recommended Improvements */}
          <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Recommended Resume Adjustments
            </h3>
            <div className="space-y-2 text-xs text-neutral-800 dark:text-neutral-200">
              {(jobData.recommendations || []).map((rec, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800 flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};

