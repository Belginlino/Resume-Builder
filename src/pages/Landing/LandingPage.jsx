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
    <div className="min-h-screen bg-[#F8F8F6] text-neutral-900 font-sans selection:bg-neutral-900 selection:text-white overflow-x-hidden">
      
      {/* 1. Header Navigation */}
      <header className="sticky top-0 z-40 bg-[#F8F8F6]/90 backdrop-blur-md border-b border-neutral-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-neutral-900 text-white flex items-center justify-center font-semibold text-sm">
              RB
            </div>
            <span className="font-semibold text-neutral-900 text-base tracking-tight">resumebuild</span>
          </div>

          <nav className="hidden lg:flex items-center gap-8 text-xs font-medium text-neutral-600">
            <a href="#workflow" className="hover:text-neutral-900 transition-colors">How it works</a>
            <a href="#features" className="hover:text-neutral-900 transition-colors">Features</a>
            <a href="#templates" className="hover:text-neutral-900 transition-colors">Templates</a>
            <Link to="/analyzer" className="hover:text-neutral-900 transition-colors">Analyzer</Link>
            <Link to="/job-matcher" className="hover:text-neutral-900 transition-colors">Job matcher</Link>
          </nav>

          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <Link
              to="/login"
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-neutral-700 hover:text-neutral-900 hover:bg-neutral-200/60 transition-colors"
            >
              Sign in
            </Link>
            <Link
              to="/dashboard"
              className="px-4 py-2 rounded-lg text-xs font-medium bg-neutral-900 text-white hover:bg-neutral-800 transition-colors flex items-center gap-1.5"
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
            className="lg:hidden p-2 rounded-lg text-neutral-700 hover:bg-neutral-200/60 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile / Tablet Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-neutral-200 bg-[#F8F8F6] px-4 sm:px-6 py-4 space-y-3">
            <nav className="flex flex-col space-y-1 text-sm font-medium text-neutral-700">
              <a href="#workflow" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-neutral-200/60 transition-colors">How it works</a>
              <a href="#features" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-neutral-200/60 transition-colors">Features</a>
              <a href="#templates" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-neutral-200/60 transition-colors">Templates</a>
              <Link to="/analyzer" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-neutral-200/60 transition-colors">Analyzer</Link>
              <Link to="/job-matcher" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-neutral-200/60 transition-colors">Job matcher</Link>
            </nav>
            <div className="flex sm:hidden flex-col gap-2 pt-3 border-t border-neutral-200">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-lg text-xs font-medium border border-neutral-300 bg-white text-neutral-900"
              >
                Sign in
              </Link>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-lg text-xs font-medium bg-neutral-900 text-white"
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
          
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-neutral-200 text-xs font-medium text-neutral-700">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>Single-column ATS layouts engineered for clean parsing</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-neutral-900 leading-[1.12]">
            Build a resume that <br className="hidden sm:inline" />
            passes ATS screening
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-neutral-600 leading-relaxed font-normal max-w-2xl mx-auto">
            Analyze your resume against real job descriptions, close keyword gaps with one-click fixes, and export selectable-text ATS PDFs from one calm workspace.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/analyzer')}
              className="w-full sm:w-auto px-6 py-3 rounded-lg text-sm font-medium bg-neutral-900 text-white hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
            >
              <Scan className="w-4 h-4" />
              <span>Analyze resume</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/resume-builder')}
              className="w-full sm:w-auto px-6 py-3 rounded-lg text-sm font-medium bg-white text-neutral-900 border border-neutral-300 hover:bg-neutral-50 transition-colors flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4 text-neutral-600" />
              <span>Build resume</span>
            </button>
          </div>
        </div>

        {/* Realistic Product Preview Mockup */}
        <div className="mt-12 sm:mt-14 max-w-5xl mx-auto rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6 shadow-sm relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-neutral-200">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-2.5 h-2.5 rounded-full bg-neutral-300 shrink-0"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-neutral-300 shrink-0"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-neutral-300 shrink-0"></div>
              <span className="ml-2 text-xs font-mono text-neutral-400 truncate">resumebuild / analyzer / report</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 font-mono text-[11px] tabular-nums shrink-0">
              ATS score: 84/100
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Score Card */}
            <div className="p-4 rounded-lg bg-neutral-50 border border-neutral-200 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase text-neutral-500">ATS Score</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-4xl font-bold text-neutral-900 font-mono">84</span>
                  <span className="text-xs font-medium text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">Strong</span>
                </div>
                <p className="text-xs text-neutral-500 mt-2 leading-relaxed">
                  High text extraction fidelity. Standard headings detected.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-neutral-200 text-xs space-y-1.5">
                <div className="flex justify-between text-neutral-600">
                  <span>ATS Compatibility</span>
                  <span className="font-mono text-neutral-900">92%</span>
                </div>
                <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-neutral-900 h-full w-[92%]"></div>
                </div>
              </div>
            </div>

            {/* Keyword Card */}
            <div className="p-4 rounded-lg bg-neutral-50 border border-neutral-200">
              <p className="text-xs font-semibold uppercase text-neutral-500 mb-3">Job Description Keywords</p>
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2 py-1 rounded text-xs bg-emerald-100 text-emerald-800 font-medium">React ✓</span>
                <span className="px-2 py-1 rounded text-xs bg-emerald-100 text-emerald-800 font-medium">TypeScript ✓</span>
                <span className="px-2 py-1 rounded text-xs bg-emerald-100 text-emerald-800 font-medium">REST APIs ✓</span>
                <span className="px-2 py-1 rounded text-xs bg-rose-100 text-rose-800 font-medium">Docker ✗</span>
                <span className="px-2 py-1 rounded text-xs bg-rose-100 text-rose-800 font-medium">GraphQL ✗</span>
              </div>
            </div>

            {/* Recommendations */}
            <div className="p-4 rounded-lg bg-neutral-50 border border-neutral-200">
              <p className="text-xs font-semibold uppercase text-neutral-500 mb-2">Recommended Fix</p>
              <p className="text-xs text-neutral-800 font-medium leading-normal">
                "Add measurable results to your experience bullet points under Vanguard Digital Solutions."
              </p>
              <button
                type="button"
                onClick={() => navigate('/resume-builder')}
                className="inline-block mt-3 text-[11px] text-blue-600 font-medium cursor-pointer hover:underline text-left"
              >
                Apply Fix in Resume Builder →
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* 3. Trusted Workflow */}
      <section id="workflow" className="py-16 bg-white border-y border-neutral-200 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Trusted Workflow</h2>
            <p className="text-2xl font-bold text-neutral-900 mt-1">Four simple steps to your target offer</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              { num: '01', title: 'Upload', desc: 'Drop your current PDF or DOCX resume for immediate parsing.' },
              { num: '02', title: 'Analyze', desc: 'Scan against 6 ATS parsing metrics and keyword coverage thresholds.' },
              { num: '03', title: 'Optimize', desc: 'Use non-hallucinating AI prompts to strengthen action verbs and impact.' },
              { num: '04', title: 'Apply', desc: 'Export ATS-safe A4 PDFs formatted for maximum screener accuracy.' },
            ].map((step, idx) => (
              <div key={idx} className="p-5 rounded-lg bg-neutral-50 border border-neutral-200 space-y-2">
                <span className="font-mono text-xs font-bold text-neutral-400">{step.num}</span>
                <h3 className="text-base font-semibold text-neutral-900">{step.title}</h3>
                <p className="text-xs text-neutral-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Why resumebuild */}
      <section id="features" className="py-20 max-w-7xl mx-auto px-6 space-y-12 scroll-mt-16">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold text-neutral-900 tracking-tight">Why resumebuild?</h2>
          <p className="text-neutral-600 text-sm mt-2">
            Designed by product engineers and recruiters to eliminate automated rejection loops.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          <div className="p-6 rounded-xl bg-white border border-neutral-200 space-y-3">
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
            <h3 className="text-lg font-semibold text-neutral-900">Explainable ATS Scoring</h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              We provide explainable compatibility metrics rather than arbitrary percentage promises. Identify column traps, standard section gaps, and missing keywords before submitting.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-white border border-neutral-200 space-y-3">
            <Cpu className="w-6 h-6 text-blue-600" />
            <h3 className="text-lg font-semibold text-neutral-900">Weighted Job Matching</h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Compare your resume against any target job description. Get precise breakdown scores for required skills, experience alignment, and missing keyword tags.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-white border border-neutral-200 space-y-3">
            <FileText className="w-6 h-6 text-neutral-900" />
            <h3 className="text-lg font-semibold text-neutral-900">ATS-Safe Templates</h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              No photos, zero complex columns, and no hidden text frames. Designed strictly around standard section hierarchies for seamless text extraction.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Templates Preview */}
      <section id="templates" className="py-16 bg-white border-t border-neutral-200 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-neutral-900">Professional ATS-Safe Templates</h2>
              <p className="text-xs text-neutral-600 mt-1">Single column and clean layouts engineered for maximum parsing reliability.</p>
            </div>
            <button
              onClick={() => navigate('/templates')}
              className="text-xs font-semibold text-neutral-900 hover:underline flex items-center gap-1"
            >
              <span>View All Templates</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {demoTemplates.slice(0, 3).map((tpl) => (
              <div key={tpl.id} className="group rounded-xl border border-neutral-200 bg-neutral-50 p-5 hover:border-neutral-900 transition-all space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-sm text-neutral-900">{tpl.name}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-100 text-emerald-800 font-semibold">
                    ATS Safe
                  </span>
                </div>
                <p className="text-xs text-neutral-500 leading-relaxed">{tpl.tagline}</p>
                <div className="h-32 rounded bg-white border border-neutral-200 p-3 flex flex-col justify-between text-[8px] text-neutral-400 font-mono select-none pointer-events-none">
                  <div className="border-b border-neutral-200 pb-1">NAME | EMAIL | PHONE</div>
                  <div className="space-y-1">
                    <div className="h-1 bg-neutral-200 rounded w-full"></div>
                    <div className="h-1 bg-neutral-200 rounded w-3/4"></div>
                  </div>
                  <div className="border-t border-neutral-200 pt-1">EXPERIENCE & SKILLS</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Footer CTA */}
      <section className="py-20 bg-neutral-900 text-white text-center px-6">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Ready to optimize your next job application?</h2>
          <p className="text-neutral-400 text-sm">
            Analyze your existing resume in under 30 seconds or build a brand new ATS-ready resume from scratch.
          </p>
          <div className="pt-2">
            <button
              onClick={() => navigate('/dashboard')}
              className="px-6 py-3 rounded-lg text-sm font-semibold bg-white text-neutral-900 hover:bg-neutral-100 transition-all shadow-md inline-flex items-center gap-2"
            >
              <span>Get Started Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="py-8 bg-neutral-950 border-t border-neutral-800 text-neutral-500 text-xs px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white">resumebuild</span>
            <span>© {new Date().getFullYear()} resumebuild Inc. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/analyzer" className="hover:text-neutral-300 transition-colors">ATS Analyzer</Link>
            <Link to="/resume-builder" className="hover:text-neutral-300 transition-colors">Resume Builder</Link>
            <Link to="/templates" className="hover:text-neutral-300 transition-colors">Templates</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
