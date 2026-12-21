import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Plus,
  Trash2,
  ExternalLink,
  Search,
  CheckCircle2,
  CalendarClock,
  Trophy
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  APPLICATION_STATUSES,
  normalizeStatus,
  STATUS_STYLES
} from '../../services/applications/statuses';
import { formatDate } from '../../utils/date';

const EMPTY_FORM = {
  jobTitle: '',
  company: '',
  status: 'saved',
  notes: '',
  url: ''
};

export const ApplicationsPage = () => {
  const { jobs, updateJob, deleteJob, addApplication, setActiveJob, addNotification } = useApp();
  const navigate = useNavigate();

  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const applications = useMemo(() => (
    jobs
      .filter((job) => {
        const matchesFilter = filter === 'all' || normalizeStatus(job.status) === filter;
        const text = `${job.jobTitle || job.title || ''} ${job.company || ''}`.toLowerCase();
        return matchesFilter && text.includes(query.trim().toLowerCase());
      })
      .slice()
      .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
  ), [jobs, filter, query]);

  const counts = useMemo(() => {
    const base = { total: jobs.length };
    APPLICATION_STATUSES.forEach((status) => {
      base[status.id] = jobs.filter((job) => normalizeStatus(job.status) === status.id).length;
    });
    return base;
  }, [jobs]);

  const handleAddApplication = async (e) => {
    e.preventDefault();
    if (!form.jobTitle.trim()) {
      addNotification('Add a role title before saving the application', 'error');
      return;
    }

    setSaving(true);
    try {
      const saved = await addApplication(form);
      if (saved) {
        setForm(EMPTY_FORM);
        setShowForm(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleOpenMatch = (job) => {
    setActiveJob(job);
    navigate('/job-matcher');
  };

  const statCards = [
    { label: 'Tracked roles', value: counts.total, icon: Briefcase, tone: 'text-neutral-900 dark:text-white' },
    { label: 'Applied', value: counts.applied, icon: CheckCircle2, tone: 'text-blue-600' },
    { label: 'Interviewing', value: counts.interviewing, icon: CalendarClock, tone: 'text-amber-600' },
    { label: 'Offers', value: counts.offer, icon: Trophy, tone: 'text-emerald-600' }
  ];

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Application Tracker
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Keep every matched role, application, and interview stage in one pipeline.
          </p>
        </div>
        <button
          onClick={() => setShowForm((prev) => !prev)}
          className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:bg-neutral-800 transition-all shadow-xs flex items-center gap-1.5 self-start"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showForm ? 'Close form' : 'Add application'}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="p-4 sm:p-5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-neutral-500 truncate">{label}</p>
              <Icon className={`w-4 h-4 shrink-0 ${tone}`} />
            </div>
            <span className={`block mt-2 text-2xl sm:text-3xl font-semibold font-mono tabular-nums ${tone}`}>{value}</span>
          </div>
        ))}
      </div>

      {showForm && (
        <form
          onSubmit={handleAddApplication}
          className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs space-y-4"
        >
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">New application</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Role title</label>
              <input
                type="text"
                value={form.jobTitle}
                onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
                placeholder="Senior Product Designer"
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Company</label>
              <input
                type="text"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                placeholder="Linear, Figma, Shopify..."
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white"
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status.id} value={status.id}>{status.label}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Notes</label>
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Referral contact, recruiter name, next step..."
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Posting URL (optional)</label>
              <input
                type="url"
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:bg-neutral-800 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save application'}
          </button>
        </form>
      )}

      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setFilter('all')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                filter === 'all'
                  ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-neutral-900 dark:border-white'
                  : 'bg-white dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700'
              }`}
            >
              All ({counts.total})
            </button>
            {APPLICATION_STATUSES.map((status) => (
              <button
                key={status.id}
                onClick={() => setFilter(status.id)}
                title={status.hint}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                  filter === status.id
                    ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-neutral-900 dark:border-white'
                    : 'bg-white dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700'
                }`}
              >
                {status.label} ({counts[status.id]})
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search roles or companies"
              className="pl-8 pr-3 py-1.5 border border-neutral-300 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white w-full md:w-64"
            />
          </div>
        </div>

        {applications.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mx-auto text-neutral-400">
              <Briefcase className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-neutral-900 dark:text-white">
              {jobs.length === 0 ? 'No applications tracked yet.' : 'Nothing matches this filter.'}
            </p>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto">
              {jobs.length === 0
                ? 'Run a job match or add a role manually to start your pipeline.'
                : 'Try a different status filter or clear the search.'}
            </p>
            {jobs.length === 0 && (
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => navigate('/job-matcher')}
                  className="px-3.5 py-2 bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 rounded-lg text-xs font-semibold"
                >
                  Match a job
                </button>
                <button
                  onClick={() => setShowForm(true)}
                  className="px-3.5 py-2 border border-neutral-300 dark:border-neutral-700 rounded-lg text-xs font-semibold text-neutral-700 dark:text-neutral-200"
                >
                  Add manually
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="bg-neutral-50 dark:bg-neutral-800/50 text-neutral-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3.5 pl-4">Role</th>
                  <th className="p-3.5">Match</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Notes</th>
                  <th className="p-3.5">Updated</th>
                  <th className="p-3.5 text-right pr-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {applications.map((job) => {
                  const status = normalizeStatus(job.status);
                  const role = job.jobTitle || job.title || 'Untitled role';
                  return (
                    <tr key={job.id} className="hover:bg-neutral-50/80 dark:hover:bg-neutral-800/40 transition-colors align-top">
                      <td className="p-3.5 pl-4">
                        <div className="font-semibold text-neutral-900 dark:text-white">{role}</div>
                        <div className="text-neutral-500">{job.company || 'Target Company'}</div>
                        {job.url && (
                          <a
                            href={job.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[11px] text-blue-600 hover:underline inline-flex items-center gap-0.5 mt-0.5"
                          >
                            Posting <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </td>
                      <td className="p-3.5">
                        {typeof job.matchScore === 'number' ? (
                          <span className="px-2 py-0.5 rounded font-mono text-[11px] bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 font-semibold">
                            {job.matchScore}%
                          </span>
                        ) : (
                          <span className="text-neutral-400">—</span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <select
                          value={status}
                          onChange={(e) => updateJob(job.id, { status: e.target.value })}
                          className={`px-2 py-1 rounded-md text-[11px] font-semibold border ${STATUS_STYLES[status]}`}
                        >
                          {APPLICATION_STATUSES.map((item) => (
                            <option key={item.id} value={item.id}>{item.label}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3.5 min-w-[180px]">
                        <input
                          type="text"
                          defaultValue={job.notes || ''}
                          onBlur={(e) => {
                            const value = e.target.value;
                            if (value !== (job.notes || '')) {
                              updateJob(job.id, { notes: value });
                            }
                          }}
                          placeholder="Add a note"
                          className="w-full px-2 py-1 border border-transparent hover:border-neutral-300 dark:hover:border-neutral-700 focus:border-neutral-400 rounded bg-transparent text-xs text-neutral-700 dark:text-neutral-300 focus:outline-none"
                        />
                      </td>
                      <td className="p-3.5 text-neutral-400 font-mono text-[11px] whitespace-nowrap">
                        {formatDate(job.updatedAt || job.createdAt)}
                      </td>
                      <td className="p-3.5 text-right pr-4 whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {job.source !== 'manual' && (
                            <button
                              type="button"
                              onClick={() => handleOpenMatch(job)}
                              className="px-2.5 py-1 rounded bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-medium"
                            >
                              View match
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteJob(job.id)}
                            aria-label={`Remove ${role}`}
                            className="p-1.5 rounded text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                            title="Remove application"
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
