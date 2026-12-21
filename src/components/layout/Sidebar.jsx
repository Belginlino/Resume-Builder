import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  Scan, 
  PlusCircle, 
  Cpu, 
  Layers, 
  Settings, 
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Tag,
  Briefcase
} from 'lucide-react';

export const Sidebar = ({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) => {
  
  const workspaceNav = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'My Resumes', path: '/resumes', icon: FileText },
    { label: 'Resume Analyzer', path: '/analyzer', icon: Scan },
    { label: 'Resume Builder', path: '/resume-builder', icon: PlusCircle },
    { label: 'Job Matcher', path: '/job-matcher', icon: Cpu },
    { label: 'Applications', path: '/applications', icon: Briefcase },
    { label: 'Templates', path: '/templates', icon: Layers },
  ];

  const toolsNav = [
    { label: 'ATS Scanner', path: '/analyzer', icon: ShieldCheck },
    { label: 'Keyword Analyzer', path: '/job-matcher', icon: Tag },
  ];

  const accountNav = [
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  const navClass = ({ isActive }) => `
    flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150
    ${isActive 
      ? 'bg-indigo-600 text-white dark:bg-indigo-500 dark:text-white shadow-xs' 
      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'}
  `;

  const toolNavClass = () => `
    flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150
    text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800
  `;

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/40 z-40 md:hidden backdrop-blur-xs"
        />
      )}

      {/* Main Sidebar Shell */}
      <aside className={`
        no-print fixed md:static inset-y-0 left-0 z-40 bg-white dark:bg-[#111827] border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between transition-all duration-300
        ${mobileOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0'}
        ${collapsed ? 'md:w-16' : 'md:w-60'}
      `}>
        <div>
          {/* Brand Header */}
          <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#1E3A8A] text-white flex items-center justify-center font-bold text-sm tracking-tight shrink-0 shadow-xs">
                RB
              </div>
              {(!collapsed || mobileOpen) && (
                <div className="flex flex-col">
                  <span className="font-semibold text-slate-900 dark:text-white text-sm tracking-tight">resumebuild</span>
                  <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">ATS Intelligence</span>
                </div>
              )}
            </div>

            {/* Desktop Collapse Toggle */}
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden md:flex p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Navigation Items */}
          <div className="p-3 space-y-6">
            
            {/* Workspace Section */}
            <div>
              {(!collapsed || mobileOpen) && (
                <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Workspace
                </p>
              )}
              <nav className="space-y-1">
                {workspaceNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={onCloseMobile}
                      className={navClass}
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {(!collapsed || mobileOpen) && <span>{item.label}</span>}
                    </NavLink>
                  );
                })}
              </nav>
            </div>

            {/* Tools Section */}
            <div>
              {(!collapsed || mobileOpen) && (
                <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Tools
                </p>
              )}
              <nav className="space-y-1">
                {toolsNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.label}
                      to={item.path}
                      onClick={onCloseMobile}
                      className={toolNavClass}
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {(!collapsed || mobileOpen) && <span>{item.label}</span>}
                    </NavLink>
                  );
                })}
              </nav>
            </div>

            {/* Account Section */}
            <div>
              {(!collapsed || mobileOpen) && (
                <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Account
                </p>
              )}
              <nav className="space-y-1">
                {accountNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={onCloseMobile}
                      className={navClass}
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {(!collapsed || mobileOpen) && <span>{item.label}</span>}
                    </NavLink>
                  );
                })}
              </nav>
            </div>

          </div>
        </div>

        {/* Footer upgrade / info pill */}
        {(!collapsed || mobileOpen) && (
          <div className="p-3 border-t border-slate-100 dark:border-slate-800">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>ATS Optimization</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-tight">
                92% parsing accuracy verified across major hiring systems.
              </p>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
