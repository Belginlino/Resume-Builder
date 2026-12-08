import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import { firestoreService } from '../services/firebase/firestoreService';
import { analyzeResumeATS } from '../services/ats/atsEngine';
import { calculateJobMatch } from '../services/jobMatcher/matchingEngine';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const { user } = useAuth();
  
  // Hydrate resumes immediately from local storage to prevent reload flicker or resets
  const [resumes, setResumes] = useState(() => {
    try {
      const raw = localStorage.getItem('careerforge_db_resumes');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return [];
  });

  // Hydrate activeResume immediately
  const [activeResume, setActiveResumeState] = useState(() => {
    try {
      const draft = localStorage.getItem('careerforge_current_draft');
      if (draft) {
        const parsedDraft = JSON.parse(draft);
        if (parsedDraft && parsedDraft.personalInfo) return parsedDraft;
      }
      const activeId = localStorage.getItem('careerforge_active_resume_id');
      const raw = localStorage.getItem('careerforge_db_resumes');
      if (raw) {
        const list = JSON.parse(raw);
        if (activeId) {
          const found = list.find(r => r.id === activeId);
          if (found) return found;
        }
        if (list.length > 0) return list[0];
      }
    } catch (e) {}
    return null;
  });

  const setActiveResume = useCallback((res) => {
    setActiveResumeState(res);
    if (res) {
      try {
        localStorage.setItem('careerforge_active_resume_id', res.id || '');
        localStorage.setItem('careerforge_current_draft', JSON.stringify(res));
      } catch (e) {}
    }
  }, []);

  const [analyses, setAnalyses] = useState([]);
  const [activeAnalysis, setActiveAnalysis] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [activeJob, setActiveJob] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // Fetch initial user data
  const loadUserData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const userResumes = await firestoreService.getResumes(user.uid);
      const userAnalyses = await firestoreService.getAnalyses(user.uid);
      const userJobs = await firestoreService.getJobs(user.uid);

      if (userResumes && userResumes.length > 0) {
        setResumes(userResumes);
        setActiveResumeState(prev => {
          if (prev) {
            const updatedMatch = userResumes.find(r => r.id === prev.id);
            return updatedMatch || prev;
          }
          return userResumes[0];
        });
      }

      setAnalyses(userAnalyses);
      if (userAnalyses.length > 0 && !activeAnalysis) {
        setActiveAnalysis(userAnalyses[0]);
      }

      setJobs(userJobs);
      if (userJobs.length > 0 && !activeJob) {
        setActiveJob(userJobs[0]);
      }
    } catch (err) {
      console.error("Error loading user data:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  // Notifications Toast helper
  const notificationIdRef = useRef(0);
  const addNotification = useCallback((message, type = 'success') => {
    // Date.now() alone collides when two notifications are queued in the same
    // millisecond (e.g. save + re-score), which duplicates React keys.
    notificationIdRef.current += 1;
    const id = `notification_${Date.now()}_${notificationIdRef.current}`;
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  }, []);

  // Save/Update Resume (supports silent auto-save)
  const saveResume = useCallback(async (resumeData, silent = false) => {
    const fallbackId = resumeData.id || 'resume_' + Date.now();
    const updatedResume = {
      ...resumeData,
      id: fallbackId,
      updatedAt: new Date().toISOString()
    };

    // Keep draft cached in storage immediately
    try {
      localStorage.setItem('careerforge_current_draft', JSON.stringify(updatedResume));
      localStorage.setItem('careerforge_active_resume_id', fallbackId);
    } catch (e) {}

    if (!user) {
      setResumes(prev => {
        const idx = prev.findIndex(r => r.id === fallbackId);
        if (idx !== -1) {
          const copy = [...prev];
          copy[idx] = updatedResume;
          return copy;
        }
        return [updatedResume, ...prev];
      });
      return updatedResume;
    }

    try {
      const saved = await firestoreService.saveResume(user.uid, updatedResume);
      setResumes(prev => {
        const idx = prev.findIndex(r => r.id === saved.id);
        if (idx !== -1) {
          const copy = [...prev];
          copy[idx] = saved;
          return copy;
        }
        return [saved, ...prev];
      });
      if (!silent) {
        addNotification('Resume saved successfully', 'success');
      }
      return saved;
    } catch (err) {
      console.warn('saveResume cloud fallback:', err);
      if (!silent) {
        addNotification('Saved locally (offline mode)', 'info');
      }
      return updatedResume;
    }
  }, [user, addNotification]);

  // Delete Resume
  const deleteResume = useCallback(async (resumeId) => {
    if (!user) return;
    try {
      await firestoreService.deleteResume(user.uid, resumeId);
      setResumes(prev => prev.filter(r => r.id !== resumeId));
      setActiveResumeState(prev => (prev?.id === resumeId ? null : prev));
      addNotification('Resume deleted', 'info');
    } catch (err) {
      addNotification('Could not delete resume', 'error');
    }
  }, [user, addNotification]);

  // Run ATS Analysis on a resume
  const runATSAnalysis = useCallback(async (resumeObj, jobDescriptionText = '', options = {}) => {
    if (!user) return null;
    try {
      const result = analyzeResumeATS(resumeObj, jobDescriptionText);
      const payload = {
        resumeId: resumeObj.id || 'uploaded_resume',
        resumeName: resumeObj.name || 'Resume',
        ...result
      };

      const saved = await firestoreService.saveAnalysis(user.uid, payload);
      setAnalyses(prev => [saved, ...prev]);
      setActiveAnalysis(saved);
      if (!options.silent) {
        addNotification('ATS Analysis completed', 'success');
      }
      return saved;
    } catch (err) {
      addNotification('ATS Analysis failed. Please try again.', 'error');
      throw err;
    }
  }, [user, addNotification]);

  // Run Job Matching
  const runJobMatch = useCallback(async (resumeObj, jobDescriptionText, companyName = 'Target Company') => {
    if (!user) return null;
    try {
      const result = calculateJobMatch(resumeObj, jobDescriptionText, companyName);
      const saved = await firestoreService.saveJob(user.uid, {
        ...result,
        status: 'saved',
        notes: '',
        source: 'job-match'
      });
      setJobs(prev => [saved, ...prev]);
      setActiveJob(saved);
      addNotification(`Job Match calculation finished (${result.matchScore}% Match)`, 'success');
      return saved;
    } catch (err) {
      addNotification('Job match processing error', 'error');
      throw err;
    }
  }, [user, addNotification]);

  // Application tracker updates
  const updateJob = useCallback(async (jobId, patch) => {
    if (!user) return null;
    try {
      const updated = await firestoreService.updateJob(user.uid, jobId, patch);
      if (updated) {
        setJobs(prev => prev.map(job => (job.id === jobId ? updated : job)));
        setActiveJob(prev => (prev?.id === jobId ? updated : prev));
      }
      return updated;
    } catch (err) {
      addNotification('Could not update the application', 'error');
      return null;
    }
  }, [user, addNotification]);

  const deleteJob = useCallback(async (jobId) => {
    if (!user) return;
    try {
      await firestoreService.deleteJob(user.uid, jobId);
      setJobs(prev => prev.filter(job => job.id !== jobId));
      setActiveJob(prev => (prev?.id === jobId ? null : prev));
      addNotification('Application removed from tracker', 'info');
    } catch (err) {
      addNotification('Could not remove the application', 'error');
    }
  }, [user, addNotification]);

  const addApplication = useCallback(async ({ jobTitle, company, status = 'saved', notes = '', url = '' }) => {
    if (!user) return null;
    try {
      const saved = await firestoreService.saveJob(user.uid, {
        jobTitle: jobTitle.trim(),
        company: (company || '').trim() || 'Target Company',
        status,
        notes,
        url,
        source: 'manual',
        matchScore: null,
        scoreBreakdown: {},
        matchingSkills: [],
        missingSkills: [],
        recommendations: []
      });
      setJobs(prev => [saved, ...prev]);
      addNotification('Application added to your tracker', 'success');
      return saved;
    } catch (err) {
      addNotification('Could not add the application', 'error');
      return null;
    }
  }, [user, addNotification]);

  // Duplicate Resume
  const duplicateResume = useCallback(async (resumeToDup) => {
    const duplicatedData = {
      ...resumeToDup,
      id: undefined,
      name: `${resumeToDup.name || 'Resume'} (Copy)`,
      updatedAt: new Date().toISOString()
    };
    return await saveResume(duplicatedData);
  }, [saveResume]);

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('careerforge_theme') || 'light';
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('careerforge_theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const createNewResume = useCallback((templateId) => {
    // Respect the user's default role/template preferences from Settings.
    let resolvedTemplate = templateId || 'template_01';
    let resolvedRole = 'Software Engineer';
    try {
      resolvedTemplate = templateId || localStorage.getItem('careerforge_default_template') || 'template_01';
      resolvedRole = localStorage.getItem('careerforge_default_role') || resolvedRole;
    } catch (e) {}

    const now = new Date().toISOString();
    const newBlank = {
      id: 'resume_' + Date.now(),
      name: 'Untitled_Resume.pdf',
      targetRole: resolvedRole,
      templateId: resolvedTemplate,
      createdAt: now,
      updatedAt: now,
      personalInfo: {
        fullName: user?.displayName || '',
        professionalTitle: resolvedRole,
        email: user?.email || '',
        phone: '',
        location: '',
        linkedin: '',
        github: '',
        portfolio: ''
      },
      summary: '',
      experience: [],
      education: [],
      skills: { programming: [], frameworks: [], tools: [], softSkills: [] },
      projects: [],
      certifications: [],
      languages: []
    };
    // Make the blank resume the active draft so the builder loads it instead of
    // falling back to the first saved resume.
    setActiveResume(newBlank);
    return newBlank;
  }, [user, setActiveResume]);

  return (
    <AppContext.Provider value={{
      resumes,
      activeResume,
      setActiveResume,
      createNewResume,
      saveResume,
      deleteResume,
      duplicateResume,
      analyses,
      activeAnalysis,
      setActiveAnalysis,
      runATSAnalysis,
      jobs,
      activeJob,
      setActiveJob,
      runJobMatch,
      updateJob,
      deleteJob,
      addApplication,
      loading,
      isCommandPaletteOpen,
      setIsCommandPaletteOpen,
      notifications,
      addNotification,
      clearNotifications,
      theme,
      setTheme,
      toggleTheme
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
