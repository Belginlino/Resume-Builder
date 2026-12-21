import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { clearLocalData } from '../../services/firebase/firestoreService';
import { User, ShieldCheck, Trash2, LogOut, Save, RefreshCw, Sun, Moon, Sparkles, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { demoTemplates } from '../../data/demoData';
import { AI_PROVIDERS, getAIConfig, saveAIConfig, isLiveAIEnabled } from '../../services/ai/aiConfig';
import { aiService } from '../../services/aiService';

export const SettingsPage = () => {
  const { user, logout, updateUserProfile } = useAuth();
  const { addNotification, theme, setTheme } = useApp();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [defaultRole, setDefaultRole] = useState(() => localStorage.getItem('careerforge_default_role') || 'Software Engineer');
  const [defaultTemplate, setDefaultTemplate] = useState(() => localStorage.getItem('careerforge_default_template') || 'template_01');

  const [initialAiConfig] = useState(() => getAIConfig());
  const [aiProvider, setAiProvider] = useState(initialAiConfig.provider);
  const [aiApiKey, setAiApiKey] = useState(initialAiConfig.apiKey);
  const [aiModel, setAiModel] = useState(initialAiConfig.model);
  const [aiBaseUrl, setAiBaseUrl] = useState(initialAiConfig.baseUrl);
  const [aiTestState, setAiTestState] = useState('idle');
  const [savingSettings, setSavingSettings] = useState(false);

  const aiLive = isLiveAIEnabled({
    provider: aiProvider,
    apiKey: aiApiKey.trim(),
    model: aiModel.trim(),
    baseUrl: aiBaseUrl.trim()
  });

  const handleAiProviderChange = (providerId) => {
    const defaults = AI_PROVIDERS[providerId];
    setAiProvider(providerId);
    setAiTestState('idle');
    setAiModel(defaults?.defaultModel || '');
    setAiBaseUrl(defaults?.defaultBaseUrl || '');
  };

  const handleTestAi = async () => {
    setAiTestState('testing');
    try {
      await aiService.testConnection({
        provider: aiProvider,
        apiKey: aiApiKey.trim(),
        model: aiModel.trim(),
        baseUrl: aiBaseUrl.trim()
      });
      setAiTestState('ok');
      addNotification('AI provider responded successfully.', 'success');
    } catch (err) {
      setAiTestState('error');
      addNotification(`AI connection failed: ${err.message}`, 'error');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await updateUserProfile({ displayName });
      localStorage.setItem('careerforge_default_role', defaultRole);
      localStorage.setItem('careerforge_default_template', defaultTemplate);
      saveAIConfig({
        provider: aiProvider,
        apiKey: aiApiKey,
        model: aiModel,
        baseUrl: aiBaseUrl
      });
      addNotification('Settings and preferences saved successfully', 'success');
    } catch (err) {
      addNotification('Failed to save settings', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleResetData = () => {
    if (window.confirm('Reset all resumes, analyses, and saved jobs to default demo data?')) {
      clearLocalData();
      addNotification('Local database reset to defaults. Reloading...', 'info');
      setTimeout(() => {
        window.location.reload();
      }, 700);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl pb-16">
      
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
          Account & Application Settings
        </h1>
        <p className="text-xs text-neutral-500 mt-1">Manage your profile, theme mode, ATS preferences, and data privacy.</p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        
        {/* Profile Details */}
        <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
          <h2 className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <User className="w-4 h-4 text-neutral-500" />
            <span>Profile Details</span>
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="settings-display-name" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Display Name</label>
              <input
                id="settings-display-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="settings-email" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Email Address</label>
              <input
                id="settings-email"
                type="email"
                disabled
                value={user?.email || 'alex.morgan@example.com'}
                className="w-full px-3 py-2 border border-neutral-200 dark:border-neutral-800 rounded-lg text-xs bg-neutral-100 dark:bg-neutral-800/40 text-neutral-500 cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Theme & Appearance */}
        <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
          <h2 className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <Sun className="w-4 h-4 text-amber-500" />
            <span>Appearance & Theme</span>
          </h2>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`flex-1 p-3.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-colors ${theme === 'light' ? 'border-neutral-900 bg-neutral-100 text-neutral-900 dark:border-white dark:bg-neutral-800 dark:text-white ring-1 ring-neutral-900 dark:ring-white' : 'border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-800'}`}
            >
              <Sun className="w-4 h-4 text-amber-500" />
              <span>Light mode</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`flex-1 p-3.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-colors ${theme === 'dark' ? 'border-neutral-900 bg-neutral-100 text-neutral-900 dark:border-white dark:bg-neutral-800 dark:text-white ring-1 ring-neutral-900 dark:ring-white' : 'border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-800'}`}
            >
              <Moon className="w-4 h-4 text-indigo-400" />
              <span>Dark mode</span>
            </button>
          </div>
        </div>

        {/* ATS Preferences */}
        <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
          <h2 className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-neutral-500" />
            <span>ATS Builder Preferences</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="settings-default-role" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Default Target Role</label>
              <input
                id="settings-default-role"
                type="text"
                value={defaultRole}
                onChange={(e) => setDefaultRole(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="settings-default-template" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Default Resume Template</label>
              <select
                id="settings-default-template"
                value={defaultTemplate}
                onChange={(e) => setDefaultTemplate(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white"
              >
                {demoTemplates.map(t => (
                  <option key={t.id} value={t.id}>{t.name} (ATS Safe)</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* AI Writing Provider */}
        <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>AI Writing Provider</span>
              </h2>
              <p className="text-xs text-neutral-500 mt-1">
                Power the summary and bullet generators with your own AI key. Without a key, resumebuild uses truthful offline templates.
              </p>
            </div>
            <span className={`self-start text-[10px] font-semibold px-2 py-1 rounded-full ${aiLive ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'}`}>
              {aiLive ? 'Live AI ready' : 'Offline templates'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Provider</label>
              <select
                value={aiProvider}
                onChange={(e) => handleAiProviderChange(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white"
              >
                {Object.values(AI_PROVIDERS).map((provider) => (
                  <option key={provider.id} value={provider.id}>{provider.label}</option>
                ))}
              </select>
            </div>

            {aiProvider !== 'offline' && (
              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Model</label>
                <input
                  type="text"
                  value={aiModel}
                  onChange={(e) => { setAiModel(e.target.value); setAiTestState('idle'); }}
                  placeholder={AI_PROVIDERS[aiProvider]?.defaultModel || 'Model name'}
                  className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white"
                />
              </div>
            )}

            {aiProvider !== 'offline' && (
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">API Key</label>
                <input
                  type="password"
                  value={aiApiKey}
                  onChange={(e) => { setAiApiKey(e.target.value); setAiTestState('idle'); }}
                  autoComplete="off"
                  placeholder="Stored locally in this browser"
                  className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white"
                />
              </div>
            )}

            {aiProvider === 'custom' && (
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Base URL</label>
                <input
                  type="url"
                  value={aiBaseUrl}
                  onChange={(e) => { setAiBaseUrl(e.target.value); setAiTestState('idle'); }}
                  placeholder="https://your-endpoint/v1"
                  className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-800 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white"
                />
              </div>
            )}
          </div>

          {aiProvider === 'openai' && (
            <p className="text-[11px] text-amber-700 dark:text-amber-400">
              OpenAI blocks direct browser requests (CORS). Use OpenRouter or Google Gemini, or point the Custom provider at your own proxy endpoint.
            </p>
          )}
          {aiProvider === 'custom' && (
            <p className="text-[11px] text-neutral-500">
              Your proxy must forward requests to the provider and return CORS headers.
            </p>
          )}

          {aiProvider !== 'offline' && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleTestAi}
                disabled={aiTestState === 'testing' || !aiApiKey.trim() || !aiModel.trim()}
                className="px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 disabled:opacity-50 flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${aiTestState === 'testing' ? 'animate-spin' : ''}`} />
                <span>{aiTestState === 'testing' ? 'Testing...' : 'Test Connection'}</span>
              </button>

              {aiTestState === 'ok' && (
                <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Connected
                </span>
              )}
              {aiTestState === 'error' && (
                <span className="text-[11px] font-semibold text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Check key, model, or base URL
                </span>
              )}

              {AI_PROVIDERS[aiProvider]?.docs && (
                <a
                  href={AI_PROVIDERS[aiProvider].docs}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] font-semibold text-blue-600 hover:underline"
                >
                  Get an API key ↗
                </a>
              )}
            </div>
          )}

          <p className="text-[11px] text-neutral-500 flex items-start gap-1.5">
            <KeyRound className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>Your key stays in this browser and is sent only to the provider you choose. For shared or production deployments, proxy AI calls through a backend instead.</span>
          </p>
        </div>

        {/* Privacy & Danger Zone */}
        <div className="p-6 rounded-xl bg-white dark:bg-neutral-900 border border-rose-200 dark:border-rose-950 space-y-4">
          <h2 className="text-sm font-bold text-rose-700 flex items-center gap-2">
            <Trash2 className="w-4 h-4" />
            <span>Privacy & Data Controls</span>
          </h2>
          <p className="text-xs text-neutral-500">
            Uploaded resumes and parsing history are private to your user account.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleResetData}
              className="px-3 py-1.5 rounded-lg border border-rose-300 text-rose-700 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset to Demo Data</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={savingSettings}
          className="px-5 py-2.5 bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 rounded-lg text-xs font-semibold hover:bg-neutral-800 disabled:opacity-60 flex items-center gap-2 shadow-xs"
        >
          <Save className="w-4 h-4" />
          <span>{savingSettings ? 'Saving...' : 'Save Preferences'}</span>
        </button>

      </form>

    </div>
  );
};

