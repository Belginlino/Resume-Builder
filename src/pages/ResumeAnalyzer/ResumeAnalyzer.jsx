import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
// pdfParser/docxParser are lazy-loaded in processFile so pdfjs-dist/mammoth
// only download when a user actually uploads a file.
import { parseRawResumeText } from '../../services/parsers/sectionExtractor';
import { bucketForSkill } from '../../services/ats/keywordEngine';
import { 
  Upload, 
  FileText, 
  Scan, 
  AlertCircle, 
  CheckCircle2, 
  Info, 
  Sparkles,
  Edit3,
  RefreshCw
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { demoResumes } from '../../data/demoData';
import { formatDate } from '../../utils/date';

export const ResumeAnalyzer = () => {
  const { runATSAnalysis, activeAnalysis, activeResume, saveResume, setActiveResume, addNotification } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [dragActive, setDragActive] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [jobDescriptionInput, setJobDescriptionInput] = useState('');
  const [currentAnalysis, setCurrentAnalysis] = useState(activeAnalysis);
  const [scannedResume, setScannedResume] = useState(null);
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') === 'keywords' ? 'keywords' : 'overview');
  const [keywordFilter, setKeywordFilter] = useState('all'); // 'all' | 'found' | 'missing'

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'keywords') setActiveTab('keywords');
    else if (tabParam === 'overview') setActiveTab('overview');
  }, [searchParams]);

  // Drag & drop handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0]);
    }
  };

  const processFile = async (file) => {
    setAnalyzing(true);
    setUploadProgress(20);

    try {
      let extractedData = { text: '', metadata: {} };
      const ext = file.name.split('.').pop().toLowerCase();

      if (ext === 'pdf') {
        const { extractTextFromPDF } = await import('../../services/parsers/pdfParser');
        extractedData = await extractTextFromPDF(file);
      } else if (ext === 'docx') {
        const { extractTextFromDOCX } = await import('../../services/parsers/docxParser');
        extractedData = await extractTextFromDOCX(file);
      } else {
        throw new Error('Unsupported file format. Please upload a valid PDF or DOCX resume file.');
      }

      setUploadProgress(60);

      // Parse structured sections
      const parsedResume = parseRawResumeText(extractedData.text);
      parsedResume.name = file.name;
      parsedResume.targetRole = 'Senior Frontend Engineer';

      setUploadProgress(85);

      // Run ATS Engine
      const analysisResult = await runATSAnalysis(parsedResume, jobDescriptionInput);
      
      // Save parsed resume to user list
      const saved = await saveResume({
        ...parsedResume,
        atsScore: analysisResult.atsScore
      });

      setActiveResume(saved);
      setScannedResume(saved);
      setCurrentAnalysis(analysisResult);
      setUploadProgress(100);
    } catch (err) {
      addNotification(err.message || 'Error processing resume file.', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  // Run Sample Scan
  const handleSampleScan = async () => {
    setAnalyzing(true);
    setUploadProgress(40);
    try {
      const sample = JSON.parse(JSON.stringify(demoResumes[0]));
      const analysisResult = await runATSAnalysis(sample, jobDescriptionInput);
      setCurrentAnalysis(analysisResult);
      setScannedResume(sample);
      setUploadProgress(100);
      addNotification('Sample ATS Analysis completed', 'success');
    } catch (err) {
      addNotification('Sample scan failed', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  // Re-run scan with job description
  const handleRescanWithJobDescription = async () => {
    if (!jobDescriptionInput.trim()) {
      addNotification('Please enter a job description to calculate tailored keyword scan.', 'info');
      return;
    }
    setAnalyzing(true);
    setUploadProgress(40);
    try {
      const targetResume = scannedResume || activeResume || demoResumes[0];
      const analysisResult = await runATSAnalysis(targetResume, jobDescriptionInput);
      setCurrentAnalysis(analysisResult);
      setUploadProgress(100);
      addNotification('Re-scanned ATS compatibility against job description!', 'success');
    } catch (err) {
      addNotification('Re-scan failed', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  // One-click fix: append missing keywords to the resume's Skills section and
  // immediately re-run the analysis so the score reflects the change.
  const handleAddMissingSkills = async (skillsToAdd) => {
    const targetResume = scannedResume || activeResume;
    if (!targetResume) {
      addNotification('Open or scan a resume before applying keyword fixes.', 'info');
      return;
    }

    const uniqueSkills = [...new Set(
      skillsToAdd
        .map((skill) => String(skill || '').trim())
        .filter(Boolean)
    )];
    if (uniqueSkills.length === 0) return;

    const currentSkills = targetResume.skills;
    let updatedSkills;

    if (Array.isArray(currentSkills)) {
      updatedSkills = [...new Set([...currentSkills, ...uniqueSkills])];
    } else {
      const base = {
        programming: [],
        frameworks: [],
        tools: [],
        softSkills: [],
        ...(currentSkills || {})
      };
      ['programming', 'frameworks', 'tools', 'softSkills'].forEach((key) => {
        base[key] = Array.isArray(base[key]) ? [...base[key]] : [];
      });

      uniqueSkills.forEach((skill) => {
        const bucket = bucketForSkill(skill);
        const exists = base[bucket].some((existing) => String(existing).toLowerCase() === skill.toLowerCase());
        if (!exists) base[bucket].push(skill);
      });

      updatedSkills = base;
    }

    const updatedResume = { ...targetResume, skills: updatedSkills };

    try {
      const saved = await saveResume(updatedResume, true);
      setScannedResume(saved);
      setActiveResume(saved);
      const analysisResult = await runATSAnalysis(saved, jobDescriptionInput, { silent: true });
      setCurrentAnalysis(analysisResult);

      // Keep the resume record's stored score in sync with the new analysis.
      if (analysisResult?.atsScore != null) {
        const rescored = await saveResume({ ...saved, atsScore: analysisResult.atsScore }, true);
        setScannedResume(rescored);
        setActiveResume(rescored);
      }

      addNotification(`Added ${uniqueSkills.length} skill${uniqueSkills.length === 1 ? '' : 's'} and re-scored the resume.`, 'success');
    } catch (err) {
      addNotification('Could not update skills on this resume.', 'error');
    }
  };

  const analysis = currentAnalysis || activeAnalysis;
  const targetResume = scannedResume || activeResume;
  const builderPath = targetResume?.id ? `/resume-builder/${targetResume.id}` : '/resume-builder';
  const missingSkillKeywords = [...new Set(
    (analysis?.keywordDistribution || [])
      .filter((item) => (item.type === 'skill' || !item.type) && item.status === 'missing')
      .map((item) => item.keyword)
  )];
  const hasContactIssue = (analysis?.criticalIssues || []).some((issue) => issue.id === 'crit_contact');
  const hasBuilderContentFix = (analysis?.improvements || []).some((issue) =>
    ['imp_verbs', 'imp_metrics', 'imp_summary', 'imp_education'].includes(issue.id)
  );

  return (
    <div className="space-y-8 pb-16">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
          ATS Resume Analyzer & Scanner
        </h1>
        <p className="text-xs text-neutral-500 mt-1">
          Upload your resume file to test ATS compatibility, detect keyword gaps, and receive actionable fixes.
        </p>
      </div>

      {/* Upload Zone */}
      <div 
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`
          border-2 border-dashed rounded-xl p-8 text-center transition-all bg-white dark:bg-neutral-900
          ${dragActive ? 'border-neutral-900 bg-neutral-50 dark:bg-neutral-800' : 'border-neutral-300 dark:border-neutral-800'}
        `}
      >
        <div className="max-w-md mx-auto space-y-4">
          <div className="w-12 h-12 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mx-auto text-neutral-600 dark:text-neutral-300">
            <Upload className="w-6 h-6" />
          </div>

          <div>
            <h3 className="font-semibold text-sm text-neutral-900 dark:text-white">Upload your resume file</h3>
            <p className="text-xs text-neutral-500 mt-1">Drop your PDF or DOCX file here or browse from your device.</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <label className="cursor-pointer px-4 py-2 rounded-lg text-xs font-semibold bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:bg-neutral-800 transition-all shadow-xs inline-flex items-center gap-2">
              <span>Browse Files</span>
              <input
                type="file"
                accept=".pdf,.docx"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={handleSampleScan}
              disabled={analyzing}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-200 flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Test Sample Scan</span>
            </button>
          </div>

          <p className="text-[11px] text-neutral-400">Supported formats: PDF, DOCX (Max 10MB)</p>
        </div>

        {analyzing && (
          <div className="mt-6 max-w-xs mx-auto space-y-2">
            <div className="flex justify-between text-xs text-neutral-600 font-mono">
              <span>Extracting & Evaluating...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full bg-neutral-200 dark:bg-neutral-800 h-2 rounded-full overflow-hidden">
              <div className="bg-neutral-900 dark:bg-white h-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
            </div>
          </div>
        )}
      </div>

      {/* Target Job Description Optional Input */}
      <div className="p-4 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-3">
        <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
          Target Job Description (Optional for Tailored Keyword Scan)
        </label>
        <textarea
          rows={3}
          value={jobDescriptionInput}
          onChange={(e) => setJobDescriptionInput(e.target.value)}
          placeholder="Paste targeted job description text here to compare required keywords against your resume..."
          className="w-full p-2.5 border border-neutral-200 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white focus:outline-none"
        />
        <button
          type="button"
          onClick={handleRescanWithJobDescription}
          disabled={analyzing}
          className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:bg-neutral-800 flex items-center gap-1.5 shadow-xs"
        >
          <Scan className="w-3.5 h-3.5" />
          <span>Run Tailored Keyword Scan</span>
        </button>
      </div>

      {/* Analysis Results View */}
      {analysis && (
        <div className="space-y-6">
          
          {/* Top Score Banner */}
          <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-1 text-center lg:text-left">
              <div className="flex items-center justify-center lg:justify-start gap-2">
                <FileText className="w-4 h-4 text-neutral-400 shrink-0" />
                <span className="text-xs font-mono font-medium text-neutral-500 truncate max-w-xs sm:max-w-md">{analysis.resumeName || 'Software_Developer_Resume.pdf'}</span>
              </div>
              <h2 className="text-xl font-semibold text-neutral-900 dark:text-white">Resume analysis report</h2>
              <p className="text-xs text-neutral-500">Evaluated on {formatDate(analysis.createdAt || Date.now())}</p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full lg:w-auto">
              <div className="flex items-center justify-center gap-4 bg-neutral-50 dark:bg-neutral-800/60 p-4 rounded-xl border border-neutral-200 dark:border-neutral-700 w-full sm:w-auto">
                <div className="text-center shrink-0">
                  <span className="text-3xl sm:text-4xl font-semibold font-mono tabular-nums text-neutral-900 dark:text-white">
                    {analysis.atsScore}
                  </span>
                  <span className="text-xs text-neutral-400 font-mono"> / 100</span>
                </div>
                <div className="border-l border-neutral-200 dark:border-neutral-700 pl-4 min-w-0">
                  <span className="inline-block px-2.5 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950 dark:border-emerald-900 dark:text-emerald-300">
                    {analysis.compatibilityLabel || 'Strong ATS compatibility'}
                  </span>
                  <p className="text-[11px] text-neutral-500 mt-1">High text extraction reliability.</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(analysis.resumeId && analysis.resumeId !== 'uploaded_resume' ? `/resume-builder/${analysis.resumeId}` : '/resume-builder')}
                className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors text-xs font-medium flex items-center gap-2 shrink-0"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit in builder</span>
              </button>
            </div>
          </div>

          {/* Sub-Score Breakdown Bars */}
          <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
            <h3 className="text-xs font-medium text-neutral-500">Score breakdown</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {[
                { label: 'ATS Compatibility', val: analysis.scores?.atsCompatibility ?? 0 },
                { label: 'Keyword Match', val: analysis.scores?.keywordMatch ?? 0 },
                { label: 'Content Quality', val: analysis.scores?.contentQuality ?? 0 },
                { label: 'Skills Coverage', val: analysis.scores?.skillsCoverage ?? 0 },
                { label: 'Formatting', val: analysis.scores?.formatting ?? 0 },
              ].map((s, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800 space-y-1.5">
                  <div className="flex justify-between text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    <span className="truncate">{s.label}</span>
                    <span className="font-mono text-neutral-900 dark:text-white font-semibold">{s.val}</span>
                  </div>
                  <div className="w-full bg-neutral-200 dark:bg-neutral-700 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-neutral-900 dark:bg-white h-full" style={{ width: `${s.val}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* One-Click ATS Fixes */}
          {(missingSkillKeywords.length > 0 || hasContactIssue || hasBuilderContentFix) && (
            <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">One-Click ATS Fixes</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {missingSkillKeywords.length > 0 && (
                  <div className="p-4 rounded-lg bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800 space-y-3">
                    <div>
                      <p className="text-sm font-semibold text-neutral-900 dark:text-white">Add missing keywords</p>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Insert {missingSkillKeywords.length} missing skill{missingSkillKeywords.length === 1 ? '' : 's'} into your Skills section and re-score automatically.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {missingSkillKeywords.slice(0, 6).map((keyword) => (
                        <span key={keyword} className="px-2 py-0.5 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-[10px] font-medium text-neutral-700 dark:text-neutral-300">
                          {keyword}
                        </span>
                      ))}
                      {missingSkillKeywords.length > 6 && (
                        <span className="px-2 py-0.5 text-[10px] font-medium text-neutral-500">+{missingSkillKeywords.length - 6} more</span>
                      )}
                    </div>
                    <button
                      onClick={() => handleAddMissingSkills(missingSkillKeywords)}
                      disabled={!targetResume}
                      title={targetResume ? 'Add these skills to the active resume' : 'Scan or open a resume first'}
                      className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-200 flex items-center gap-1.5 shadow-xs disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Add to resume &amp; re-scan</span>
                    </button>
                  </div>
                )}

                {(hasContactIssue || hasBuilderContentFix) && (
                  <div className="p-4 rounded-lg bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800 space-y-3">
                    <div>
                      <p className="text-sm font-semibold text-neutral-900 dark:text-white">Improve resume content</p>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {hasContactIssue
                          ? 'Add the missing contact details, then strengthen your summary and bullet points in the editor.'
                          : 'Strengthen your summary and bullet points in the editor to raise content and formatting scores.'}
                      </p>
                    </div>
                    <button
                      onClick={() => navigate(builderPath)}
                      className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Open in Builder</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tabs Control */}
          <div className="flex border-b border-neutral-200 dark:border-neutral-800 gap-6 text-xs font-medium">
            <button
              onClick={() => { setActiveTab('overview'); setSearchParams({ tab: 'overview' }); }}
              className={`pb-2.5 transition-colors border-b-2 ${activeTab === 'overview' ? 'border-neutral-900 text-neutral-900 dark:border-white dark:text-white font-semibold' : 'border-transparent text-neutral-500'}`}
            >
              Issues & Fixes
            </button>
            <button
              onClick={() => { setActiveTab('keywords'); setSearchParams({ tab: 'keywords' }); }}
              className={`pb-2.5 transition-colors border-b-2 ${activeTab === 'keywords' ? 'border-neutral-900 text-neutral-900 dark:border-white dark:text-white font-semibold' : 'border-transparent text-neutral-500'}`}
            >
              Keyword Analysis ({analysis.keywordDistribution?.length || 0})
            </button>
          </div>

          {/* Tab 1: Issues & Fixes */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              
              {/* Critical Issues */}
              {(analysis.criticalIssues || []).length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-600 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    <span>Critical Issues ({(analysis.criticalIssues || []).length})</span>
                  </h3>
                  {analysis.criticalIssues.map((issue, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-rose-50/50 border border-rose-200 text-xs space-y-2">
                      <div className="flex justify-between items-start">
                        <span className="font-semibold text-rose-900 text-sm">{issue.title}</span>
                        <span className="px-2 py-0.5 rounded bg-rose-200 text-rose-800 font-mono text-[10px] uppercase font-bold">
                          {issue.severity} Severity
                        </span>
                      </div>
                      <p className="text-neutral-700">{issue.explanation}</p>
                      {issue.whyItMatters && (
                        <p className="text-neutral-500 italic">Why it matters: {issue.whyItMatters}</p>
                      )}
                      <div className="pt-2 border-t border-rose-200 text-rose-900 font-medium flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-rose-600" />
                        <span>Recommended Fix: {issue.recommendedFix}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Improvements */}
              {(analysis.improvements || []).length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-600 flex items-center gap-1.5">
                    <Info className="w-4 h-4" />
                    <span>Recommended Improvements ({(analysis.improvements || []).length})</span>
                  </h3>
                  {analysis.improvements.map((imp, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 text-xs space-y-2">
                      <span className="font-semibold text-amber-950 text-sm">{imp.title}</span>
                      <p className="text-neutral-700">{imp.explanation}</p>
                      <div className="pt-2 border-t border-amber-200 text-amber-900 font-medium">
                        Fix: {imp.recommendedFix}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Strengths */}
              {(analysis.strengths || []).length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-600 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Resume Strengths</span>
                  </h3>
                  <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 space-y-2 text-xs text-emerald-950">
                    {analysis.strengths.map((str, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{str}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* Tab 2: Keyword Analyzer */}
          {activeTab === 'keywords' && (
            <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Keyword Analysis</h3>
                  <p className="text-[11px] text-neutral-500 mt-1">
                    {(analysis.keywordCoverage?.required || []).length} required
                    {(analysis.keywordCoverage?.preferred || []).length > 0 && ` · ${analysis.keywordCoverage.preferred.length} preferred`}
                    {(analysis.keywordCoverage?.requiredMissing || []).length > 0 && ` · ${analysis.keywordCoverage.requiredMissing.length} required missing`}
                  </p>
                </div>
                <div className="flex gap-2 text-xs">
                  {['all', 'found', 'missing'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setKeywordFilter(f)}
                      className={`px-2.5 py-1 rounded capitalize font-medium ${keywordFilter === f ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'}`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {(() => {
                const items = (analysis.keywordDistribution || [])
                  .filter((item) => keywordFilter === 'all' || item.status === keywordFilter);

                if (items.length === 0) {
                  return (
                    <p className="text-xs text-neutral-500">No keywords match this filter.</p>
                  );
                }

                return (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {items.map((item, idx) => {
                      const isFound = item.status === 'found';
                      const isContext = item.priority === 'context';
                      const tone = isFound
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-950 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300'
                        : isContext
                          ? 'bg-neutral-50 border-neutral-200 text-neutral-700 dark:bg-neutral-800/40 dark:border-neutral-700 dark:text-neutral-300'
                          : 'bg-rose-50 border-rose-200 text-rose-950 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300';

                      return (
                        <div key={`${item.keyword}-${idx}`} className={`p-3 rounded-lg border text-xs flex items-start justify-between gap-2 ${tone}`}>
                          <div className="min-w-0">
                            <span className="font-medium break-words">{item.keyword}</span>
                            <span className="block text-[9px] uppercase tracking-wide opacity-60">
                              {item.priority === 'preferred' ? 'Preferred' : isContext ? 'JD keyword' : 'Required'}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] font-bold uppercase shrink-0">
                            {isFound ? `Found (${item.count})` : 'Missing'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}

        </div>
      )}

    </div>
  );
};

