import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { 
  Scan, 
  PlusCircle, 
  Cpu, 
  FileText, 
  Copy, 
  Trash2,
  ArrowRight
} from 'lucide-react';
import { formatDate } from '../../utils/date';
import { APPLICATION_STATUSES, normalizeStatus } from '../../services/applications/statuses';

export const Dashboard = () => {
  const { user } = useAuth();
  const { resumes, analyses, jobs, setActiveResume, duplicateResume, deleteResume, createNewResume } = useApp();
  const navigate = useNavigate();

  const handleCreateNewResume = () => {
    createNewResume();
    navigate('/resume-builder');
  };

  const userName = user?.displayName || user?.email?.split('@')[0] || 'Alex';
  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good morning' : currentHour < 18 ? 'Good afternoon' : 'Good evening';
  const latestAnalysis = analyses[0] || null;
  const latestJob = jobs[0] || null;
  const pipeline = APPLICATION_STATUSES.map((status) => ({
    ...status,
    count: jobs.filter((job) => normalizeStatus(job.status) === status.id).length
  }));

  return (
    <div className="space-y-8 pb-12">
      
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white">
            {greeting}, {userName}
          </h1>
          <p className="text-xs text-neutral-500 mt-1">Your resume workspace and ATS health at a glance</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/analyzer')}
            className="px-3.5 py-2 rounded-lg text-xs font-medium bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors flex items-center gap-1.5"
          >
            <Scan className="w-3.5 h-3.5" />
            <span>Scan resume</span>
          </button>
          <button
            type="button"
            onClick={handleCreateNewResume}
            className="px-3.5 py-2 rounded-lg text-xs font-medium bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors flex items-center gap-1.5"
          >
            <PlusCircle className="w-3.5 h-3.5 text-neutral-500" />
            <span>New resume</span>
          </button>
        </div>
      </div>

      {/* 2. Quick Actions Bar */}
      <div>
        <p className="text-xs font-medium text-neutral-500 mb-3">
          Quick actions
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => navigate('/analyzer')}
            className="group w-full text-left p-5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors cursor-pointer space-y-2.5"
          >
            <div className="w-9 h-9 rounded-lg bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-700 dark:text-neutral-200 group-hover:bg-neutral-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-neutral-900 transition-colors">
              <Scan className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-medium text-sm text-neutral-900 dark:text-white flex items-center justify-between">
                <span>Analyze resume</span>
                <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
              </h3>
              <p className="text-xs text-neutral-500 mt-1">Upload an existing resume and run explainable ATS scanning.</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/resume-builder')}
            className="group w-full text-left p-5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors cursor-pointer space-y-2.5"
          >
            <div className="w-9 h-9 rounded-lg bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-700 dark:text-neutral-200 group-hover:bg-neutral-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-neutral-900 transition-colors">
              <PlusCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-medium text-sm text-neutral-900 dark:text-white flex items-center justify-between">
                <span>Build resume</span>
                <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
              </h3>
              <p className="text-xs text-neutral-500 mt-1">Create an ATS-friendly resume from scratch with live A4 preview.</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/job-matcher')}
            className="group sm:col-span-2 lg:col-span-1 w-full text-left p-5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors cursor-pointer space-y-2.5"
          >
            <div className="w-9 h-9 rounded-lg bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-700 dark:text-neutral-200 group-hover:bg-neutral-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-neutral-900 transition-colors">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-medium text-sm text-neutral-900 dark:text-white flex items-center justify-between">
                <span>Match a job</span>
                <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
              </h3>
              <p className="text-xs text-neutral-500 mt-1">Compare your resume against a target role for keyword gaps.</p>
            </div>
          </button>
        </div>
      </div>

      {/* 3. Main Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <p className="text-xs font-medium text-neutral-500">ATS resume score</p>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-neutral-900 dark:text-white">
              {latestAnalysis ? latestAnalysis.atsScore : '—'}
            </span>
            {latestAnalysis && <span className="text-xs text-neutral-400">/ 100</span>}
          </div>
          <span className="inline-block mt-2 text-xs text-neutral-500 truncate max-w-full">
            {latestAnalysis?.compatibilityLabel || 'Not analyzed yet'}
          </span>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <p className="text-xs font-medium text-neutral-500">Target job match</p>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-neutral-900 dark:text-white">
              {latestJob ? `${latestJob.matchScore}%` : '—'}
            </span>
          </div>
          <span className="inline-block mt-2 text-xs text-neutral-500 truncate max-w-full">
            {latestJob?.jobTitle || latestJob?.title || 'No match yet'}
          </span>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <p className="text-xs font-medium text-neutral-500">Resumes created</p>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-neutral-900 dark:text-white">
              {resumes.length}
            </span>
          </div>
          <span className="inline-block mt-2 text-xs text-neutral-500">
            Active versions
          </span>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <p className="text-xs font-medium text-neutral-500">Job matches run</p>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-neutral-900 dark:text-white">{jobs.length}</span>
          </div>
          <span className="inline-block mt-2 text-xs text-neutral-500">
            Target roles compared
          </span>
        </div>
      </div>

      {/* 4. Application Pipeline */}
      <div className="p-5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-sm text-neutral-900 dark:text-white">Application Pipeline</h2>
            <p className="text-xs text-neutral-500">
              {jobs.length === 0 ? 'Match a job to start tracking applications.' : `${jobs.length} tracked role${jobs.length === 1 ? '' : 's'} across your pipeline.`}
            </p>
          </div>
          <button
            onClick={() => navigate('/applications')}
            className="text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white flex items-center gap-1"
          >
            <span>Open tracker</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {pipeline.map((status) => (
            <button
              key={status.id}
              type="button"
              onClick={() => navigate('/applications')}
              className="text-left p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors"
              title={status.hint}
            >
              <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                {status.label}
              </span>
              <span className="block mt-1 text-xl font-bold font-mono text-neutral-900 dark:text-white">
                {status.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 5. Resume Health Widget */}
      <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
        
        {/* Circular Gauge Score */}
        <div className="flex flex-col items-center justify-center text-center border-b lg:border-b-0 lg:border-r border-neutral-200 dark:border-neutral-800 pb-6 lg:pb-0 lg:pr-8">
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="42"
                className="text-neutral-100 dark:text-neutral-800 stroke-current"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                className="text-neutral-900 dark:text-white stroke-current transition-all duration-1000 ease-out"
                strokeWidth="10"
                strokeDasharray={2 * Math.PI * 42}
                strokeDashoffset={2 * Math.PI * 42 * (1 - (latestAnalysis?.atsScore ?? 0) / 100)}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold font-mono text-neutral-900 dark:text-white">
                {latestAnalysis?.atsScore ?? 0}
              </span>
              <span className="text-[10px] text-neutral-400 font-mono">/ 100</span>
            </div>
          </div>
          <p className="mt-3 text-sm font-bold text-neutral-900 dark:text-white">
            {latestAnalysis?.compatibilityLabel || 'No analysis yet'}
          </p>
          <p className="text-xs text-neutral-500 mt-1 max-w-xs">
            {latestAnalysis ? 'Standard single column format with clear headings.' : 'Run a resume scan to see your health breakdown.'}
          </p>
        </div>

        {/* Progress Breakdown bars */}
        <div className="lg:col-span-2 space-y-3.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
            Resume Health Breakdown
          </p>

          {[
            { label: 'ATS Compatibility', score: latestAnalysis?.scores?.atsCompatibility ?? 0 },
            { label: 'Content Quality', score: latestAnalysis?.scores?.contentQuality ?? 0 },
            { label: 'Keyword Coverage', score: latestAnalysis?.scores?.keywordMatch ?? 0 },
            { label: 'Formatting Hierarchy', score: latestAnalysis?.scores?.formatting ?? 0 },
            { label: 'Skills Coverage', score: latestAnalysis?.scores?.skillsCoverage ?? 0 },
          ].map((item, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-neutral-700 dark:text-neutral-300">
                <span>{item.label}</span>
                <span className="font-mono text-neutral-900 dark:text-white">{item.score}%</span>
              </div>
              <div className="w-full bg-neutral-100 dark:bg-neutral-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-neutral-900 dark:bg-white h-full transition-all duration-500"
                  style={{ width: `${item.score}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. Recent Resumes Table */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-sm text-neutral-900 dark:text-white">Recent Resumes</h2>
            <p className="text-xs text-neutral-500">Manage and update saved resume versions.</p>
          </div>
          <button
            onClick={handleCreateNewResume}
            className="text-xs font-semibold text-neutral-900 dark:text-white hover:underline flex items-center gap-1"
          >
            <span>+ Create New</span>
          </button>
        </div>

        {resumes.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mx-auto text-neutral-400">
              <FileText className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-neutral-900 dark:text-white">Your next opportunity starts here.</p>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto">Create your first resume or upload an existing file to run ATS analysis.</p>
            <button
              onClick={() => navigate('/resume-builder')}
              className="px-4 py-2 bg-neutral-900 text-white rounded-lg text-xs font-semibold"
            >
              Create Resume
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead className="bg-neutral-50 dark:bg-neutral-800/50 text-neutral-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3.5 pl-4">Resume</th>
                  <th className="p-3.5">Target Role</th>
                  <th className="p-3.5">ATS Score</th>
                  <th className="p-3.5">Updated</th>
                  <th className="p-3.5 text-right pr-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {resumes.map((res) => {
                  const score = typeof res.atsScore === 'number' ? res.atsScore : null;
                  const scoreTone = score === null
                    ? 'bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400'
                    : score >= 75
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : score >= 50
                        ? 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300';
                  return (
                  <tr key={res.id} className="hover:bg-neutral-50/80 dark:hover:bg-neutral-800/40 transition-colors">
                    <td className="p-3.5 pl-4 font-medium text-neutral-900 dark:text-white">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-neutral-500 shrink-0" />
                        <span className="truncate max-w-xs">{res.name}</span>
                      </div>
                    </td>
                    <td className="p-3.5 text-neutral-600 dark:text-neutral-400">
                      {res.targetRole || 'General'}
                    </td>
                    <td className="p-3.5">
                      <span className={`inline-block px-2 py-0.5 rounded font-mono text-[11px] font-semibold ${scoreTone}`}>
                        {score ?? '—'}
                      </span>
                    </td>
                    <td className="p-3.5 text-neutral-400 font-mono text-[11px] whitespace-nowrap">
                      {formatDate(res.updatedAt)}
                    </td>
                    <td className="p-3.5 text-right pr-4 whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => { setActiveResume(res); navigate(`/resume-builder/${res.id}`); }}
                          className="px-2.5 py-1 rounded bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-medium"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateResume(res)}
                          aria-label={`Duplicate ${res.name}`}
                          className="p-1.5 rounded text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                          title="Duplicate"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteResume(res.id)}
                          aria-label={`Delete ${res.name}`}
                          className="p-1.5 rounded text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
