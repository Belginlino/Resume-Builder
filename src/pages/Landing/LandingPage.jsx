import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ArrowRight,
  Scan,
  FileText,
  Cpu,
  Menu,
  X
} from 'lucide-react';
import { demoTemplates } from '../../data/demoData';

export const LandingPage = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F4F7FA] dark:bg-[#0F172A] text-slate-900 dark:text-slate-50 font-sans selection:bg-[#007BFF] selection:text-white overflow-x-hidden">

      {/* 1. Header Navigation */}
      <header className="sticky top-0 z-40 bg-[#F4F7FA]/90 dark:bg-[#0F172A]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#007BFF] text-white flex items-center justify-center font-semibold text-sm">
              RB
            </div>
            <span className="font-semibold text-slate-900 dark:text-white text-base tracking-tight">resumebuild</span>
          </div>

          <nav className="hidden lg:flex items-center gap-8 text-xs font-medium text-slate-600 dark:text-slate-300">
            <a href="#workflow" className="hover:text-[#007BFF] dark:hover:text-white transition-colors">How it works</a>
            <a href="#features" className="hover:text-[#007BFF] dark:hover:text-white transition-colors">Features</a>
            <a href="#templates" className="hover:text-[#007BFF] dark:hover:text-white transition-colors">Templates</a>
            <Link to="/analyzer" className="hover:text-[#007BFF] dark:hover:text-white transition-colors">Analyzer</Link>
            <Link to="/job-matcher" className="hover:text-[#007BFF] dark:hover:text-white transition-colors">Job matcher</Link>
          </nav>

          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <Link
              to="/login"
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
            >
              Sign in
            </Link>
            <Link
              to="/dashboard"
              className="px-4 py-2 rounded-lg text-xs font-medium bg-[#007BFF] text-white hover:bg-[#0066D6] transition-colors flex items-center gap-1.5"
            >
              <span>Open workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile / Tablet Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-[#F4F7FA] dark:bg-[#0F172A] px-4 sm:px-6 py-4 space-y-3">
            <nav className="flex flex-col space-y-1 text-sm font-medium text-slate-700 dark:text-slate-200">
              <a href="#workflow" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors">How it works</a>
              <a href="#features" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors">Features</a>
              <a href="#templates" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors">Templates</a>
              <Link to="/analyzer" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors">Analyzer</Link>
              <Link to="/job-matcher" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors">Job matcher</Link>
            </nav>
            <div className="flex sm:hidden flex-col gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-lg text-xs font-medium border border-[#0891B2] text-[#0891B2] dark:text-cyan-300"
              >
                Sign in
              </Link>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-lg text-xs font-medium bg-[#007BFF] text-white"
              >
                Open workspace
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* 2. Hero Section */}
      <section className="pt-12 sm:pt-16 pb-16 sm:pb-20 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto space-y-5 sm:space-y-6">

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-[#1F2937] border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0891B2] shrink-0" />
            <span>Single-column ATS layouts engineered for clean parsing</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
            Build a resume that <br className="hidden sm:inline" />
            passes <span className="text-[#007BFF]">ATS screening</span>
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-slate-600 dark:text-slate-400 leading-relaxed font-normal max-w-2xl mx-auto">
            Analyze your resume against real job descriptions, close keyword gaps with one-click fixes, and export selectable-text ATS PDFs from one focused workspace.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/analyzer')}
              className="w-full sm:w-auto px-6 py-3 rounded-lg text-sm font-semibold bg-[#007BFF] text-white hover:bg-[#0066D6] transition-colors flex items-center justify-center gap-2"
            >
              <Scan className="w-4 h-4" />
              <span>Analyze resume</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/resume-builder')}
              className="w-full sm:w-auto px-6 py-3 rounded-lg text-sm font-semibold bg-white dark:bg-[#1F2937] text-[#0891B2] dark:text-cyan-300 border border-[#0891B2] hover:bg-[#0891B2]/10 transition-colors flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4" />
              <span>Build resume</span>
            </button>
          </div>
        </div>

        {/* NeoFlow Product Preview Mockup */}
        <div className="mt-12 sm:mt-14 max-w-5xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#1F2937] p-4 sm:p-6 shadow-xl relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-200 dark:border-slate-700/70">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-2.5 h-2.5 rounded-full bg-[#007BFF] shrink-0"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-[#0891B2] shrink-0"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-[#F97316] shrink-0"></div>
              <span className="ml-2 text-xs font-mono text-slate-500 dark:text-slate-400 truncate">resumebuild / analyzer / report</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#0891B2]/15 border border-[#0891B2]/40 text-[#0891B2] dark:text-cyan-300 font-mono text-[11px] tabular-nums shrink-0">
              ATS score: 84/100
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            {/* Score Card */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0F172A]/70 border border-slate-200 dark:border-slate-700/60 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">ATS Score</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-4xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">84</span>
                  <span className="text-xs font-medium text-[#0891B2] dark:text-cyan-300 bg-[#0891B2]/15 px-2 py-0.5 rounded-full">Strong</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  High text extraction fidelity. Standard headings detected.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700/60 text-xs space-y-2">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>ATS compatibility</span>
                  <span className="font-mono text-[#007BFF] font-medium tabular-nums">92%</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-[#007BFF] h-full w-[92%] rounded-full"></div>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300 pt-1">
                  <span>Keyword match</span>
                  <span className="font-mono text-[#F97316] font-medium tabular-nums">68%</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-[#F97316] h-full w-[68%] rounded-full"></div>
                </div>
              </div>
            </div>

            {/* Keyword Card */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0F172A]/70 border border-slate-200 dark:border-slate-700/60">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">Job description keywords</p>
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2.5 py-1 rounded-full text-xs bg-[#0891B2]/15 text-[#0891B2] dark:text-cyan-300 border border-[#0891B2]/30 font-medium">React ✓</span>
                <span className="px-2.5 py-1 rounded-full text-xs bg-[#0891B2]/15 text-[#0891B2] dark:text-cyan-300 border border-[#0891B2]/30 font-medium">TypeScript ✓</span>
                <span className="px-2.5 py-1 rounded-full text-xs bg-[#0891B2]/15 text-[#0891B2] dark:text-cyan-300 border border-[#0891B2]/30 font-medium">REST APIs ✓</span>
                <span className="px-2.5 py-1 rounded-full text-xs bg-[#F97316]/15 text-[#F97316] border border-[#F97316]/30 font-medium">Docker ✗</span>
                <span className="px-2.5 py-1 rounded-full text-xs bg-[#F97316]/15 text-[#F97316] border border-[#F97316]/30 font-medium">GraphQL ✗</span>
              </div>
            </div>

            {/* Recommendations */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0F172A]/70 border border-slate-200 dark:border-slate-700/60 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Recommended fix</p>
                <p className="text-xs text-slate-700 dark:text-slate-200 font-medium leading-relaxed">
                  Add measurable results to your experience bullets under your most recent role.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/resume-builder')}
                className="mt-4 w-full py-2 px-3 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition-opacity"
              >
                Open in Resume Builder
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* 3. Trusted Workflow */}
      <section id="workflow" className="py-16 bg-white dark:bg-[#1F2937]/40 border-y border-slate-200 dark:border-slate-800 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-xs font-medium text-[#0891B2] uppercase tracking-wider">Workflow</h2>
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white mt-1">Four steps to your next application</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              { num: '01', color: 'text-[#007BFF]', title: 'Upload', desc: 'Drop your current PDF or DOCX resume for immediate parsing.' },
              { num: '02', color: 'text-[#0891B2]', title: 'Analyze', desc: 'Scan against ATS parsing checks and keyword coverage thresholds.' },
              { num: '03', color: 'text-[#F97316]', title: 'Optimize', desc: 'Add missing skills and strengthen bullets without fabricated claims.' },
              { num: '04', color: 'text-[#007BFF]', title: 'Apply', desc: 'Export selectable-text ATS PDFs and track every role in one pipeline.' },
            ].map((step) => (
              <div key={step.num} className="p-5 rounded-xl bg-slate-50 dark:bg-[#1F2937] border border-slate-200 dark:border-slate-700/70 space-y-2">
                <span className={`font-mono text-xs font-semibold ${step.color}`}>{step.num}</span>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">{step.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Why resumebuild */}
      <section id="features" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 space-y-10 scroll-mt-16">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight">Why resumebuild</h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-2">
            Built to give clear, explainable ATS feedback before you hit submit.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          <div className="p-6 rounded-xl bg-white dark:bg-[#1F2937] border border-slate-200 dark:border-slate-700/70 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-[#0891B2]/15 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-[#0891B2]" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Explainable ATS scoring</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              See exact compatibility metrics, section checks, and missing keywords instead of black-box percentages.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-white dark:bg-[#1F2937] border border-slate-200 dark:border-slate-700/70 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-[#007BFF]/15 flex items-center justify-center">
              <Cpu className="w-5 h-5 text-[#007BFF]" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Weighted job matching</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Compare your resume against any job description with separate required and preferred skill gaps.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-white dark:bg-[#1F2937] border border-slate-200 dark:border-slate-700/70 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-[#F97316]/15 flex items-center justify-center">
              <FileText className="w-5 h-5 text-[#F97316]" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">ATS-safe templates</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Single-column layouts with standard section headers for clean text extraction across hiring systems.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Templates Preview */}
      <section id="templates" className="py-16 bg-white dark:bg-[#1F2937]/40 border-t border-slate-200 dark:border-slate-800 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Professional ATS-safe templates</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">Clean layouts engineered for reliable parsing and crisp PDF export.</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/templates')}
              className="text-xs font-medium text-[#007BFF] hover:underline flex items-center gap-1 self-start sm:self-auto"
            >
              <span>View all templates</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {demoTemplates.slice(0, 3).map((tpl) => (
              <div key={tpl.id} className="group rounded-xl border border-slate-200 dark:border-slate-700/70 bg-slate-50 dark:bg-[#1F2937] p-5 hover:border-[#007BFF] transition-colors space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-sm text-slate-900 dark:text-white">{tpl.name}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#0891B2]/15 text-[#0891B2] dark:text-cyan-300 font-medium">
                    ATS safe
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{tpl.tagline}</p>
                <div className="h-32 rounded-lg bg-white dark:bg-[#0F172A]/70 border border-slate-200 dark:border-slate-700/60 p-3 flex flex-col justify-between text-[8px] text-slate-400 font-mono select-none pointer-events-none">
                  <div className="border-b border-slate-200 dark:border-slate-700 pb-1">NAME | EMAIL | PHONE</div>
                  <div className="space-y-1">
                    <div className="h-1 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
                    <div className="h-1 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                  </div>
                  <div className="border-t border-slate-200 dark:border-slate-700 pt-1">EXPERIENCE & SKILLS</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Footer CTA */}
      <section className="py-16 sm:py-20 bg-[#1F2937] border-t border-slate-700/60 text-white text-center px-4 sm:px-6">
        <div className="max-w-3xl mx-auto space-y-5">
          <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight">Ready to optimize your next application?</h2>
          <p className="text-slate-300 text-sm">
            Analyze your existing resume or build a new ATS-ready resume from scratch.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-6 py-3 rounded-lg text-sm font-semibold bg-[#007BFF] text-white hover:bg-[#0066D6] transition-colors inline-flex items-center gap-2"
            >
              <span>Open workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="py-8 bg-[#0F172A] border-t border-slate-800 text-slate-400 text-xs px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white">resumebuild</span>
            <span>© {new Date().getFullYear()} resumebuild</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/analyzer" className="hover:text-[#007BFF] transition-colors">ATS Analyzer</Link>
            <Link to="/resume-builder" className="hover:text-[#007BFF] transition-colors">Resume Builder</Link>
            <Link to="/templates" className="hover:text-[#007BFF] transition-colors">Templates</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
