/**
 * Job Notification Tracker — Routing, filters, job cards, saved jobs
 */

const SAVED_IDS_KEY = 'jobTrackerSavedIds';
const PREFERENCES_KEY = 'jobTrackerPreferences';
const STATUS_KEY = 'jobTrackerStatus';
const STATUS_UPDATES_KEY = 'jobTrackerStatusUpdates';
const TEST_CHECKLIST_KEY = 'jobTrackerTestChecklist';
const PROOF_KEY = 'jobTrackerProof';
const STEP_COMPLETION_KEY = 'jobTrackerStepCompletion';

function getDigestKey(date) {
  const dateStr = date instanceof Date ? date.toISOString().split('T')[0] : date;
  return `jobTrackerDigest_${dateStr}`;
}

function getTodayDateString() {
  return new Date().toISOString().split('T')[0];
}

const routes = {
  '/': 'Home',
  '/dashboard': 'Dashboard',
  '/saved': 'Saved',
  '/digest': 'Digest',
  '/settings': 'Settings',
  '/proof': 'Proof',
  '/jt/07-test': 'Test Checklist',
  '/jt/08-ship': 'Ship',
  '/jt/proof': 'Final Proof'
};

function getCurrentRoute() {
  const hash = window.location.hash.slice(1) || '/';
  return routes[hash] ? hash : '/';
}

// ——— Saved jobs (localStorage) ———
function getSavedIds() {
  try {
    const raw = localStorage.getItem(SAVED_IDS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (_) {
    return [];
  }
}

function saveJob(id) {
  const ids = getSavedIds();
  if (ids.includes(id)) return;
  ids.push(id);
  localStorage.setItem(SAVED_IDS_KEY, JSON.stringify(ids));
}

function unsaveJob(id) {
  let ids = getSavedIds().filter((i) => i !== id);
  localStorage.setItem(SAVED_IDS_KEY, JSON.stringify(ids));
}

// ——— Preferences (localStorage) ———
function getPreferences() {
  try {
    const raw = localStorage.getItem(PREFERENCES_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function savePreferences(prefs) {
  localStorage.setItem(PREFERENCES_KEY, JSON.stringify(prefs));
}

function getDefaultPreferences() {
  return {
    roleKeywords: '',
    preferredLocations: [],
    preferredMode: [],
    experienceLevel: '',
    skills: '',
    minMatchScore: 40
  };
}

// ——— Job Status (localStorage) ———
function getAllStatuses() {
  try {
    const raw = localStorage.getItem(STATUS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

function getJobStatus(jobId) {
  const statuses = getAllStatuses();
  return statuses[jobId] || 'Not Applied';
}

function setJobStatus(jobId, status) {
  const statuses = getAllStatuses();
  statuses[jobId] = status;
  localStorage.setItem(STATUS_KEY, JSON.stringify(statuses));
  
  // Track status update history
  const updates = getStatusUpdates();
  updates.push({
    jobId,
    status,
    date: new Date().toISOString()
  });
  // Keep only last 50 updates
  if (updates.length > 50) {
    updates.shift();
  }
  localStorage.setItem(STATUS_UPDATES_KEY, JSON.stringify(updates));
}

function getStatusUpdates() {
  try {
    const raw = localStorage.getItem(STATUS_UPDATES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (_) {
    return [];
  }
}

function getRecentStatusUpdates(limit = 10) {
  const updates = getStatusUpdates();
  return updates.slice(-limit).reverse();
}

// ——— Test Checklist (localStorage) ———
function getTestChecklist() {
  try {
    const raw = localStorage.getItem(TEST_CHECKLIST_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

function setTestChecklistItem(testId, checked) {
  const checklist = getTestChecklist();
  checklist[testId] = checked;
  localStorage.setItem(TEST_CHECKLIST_KEY, JSON.stringify(checklist));
}

function resetTestChecklist() {
  localStorage.removeItem(TEST_CHECKLIST_KEY);
}

function getAllTestsPassed() {
  const checklist = getTestChecklist();
  return TEST_ITEMS.every((item) => checklist[item.id] === true);
}

const TEST_ITEMS = [
  {
    id: 'preferences-persist',
    label: 'Preferences persist after refresh',
    tooltip: 'Go to Settings, set preferences, refresh page, verify they remain.'
  },
  {
    id: 'match-score-calculates',
    label: 'Match score calculates correctly',
    tooltip: 'Set preferences, check job cards show match score badges with correct colors.'
  },
  {
    id: 'show-only-matches-toggle',
    label: '"Show only matches" toggle works',
    tooltip: 'Enable toggle, verify only jobs above threshold appear.'
  },
  {
    id: 'save-job-persists',
    label: 'Save job persists after refresh',
    tooltip: 'Save a job, refresh page, verify it remains saved.'
  },
  {
    id: 'apply-opens-new-tab',
    label: 'Apply opens in new tab',
    tooltip: 'Click Apply button, verify new tab opens with job URL.'
  },
  {
    id: 'status-update-persists',
    label: 'Status update persists after refresh',
    tooltip: 'Change job status, refresh page, verify status remains.'
  },
  {
    id: 'status-filter-works',
    label: 'Status filter works correctly',
    tooltip: 'Filter by status (e.g., Applied), verify only matching jobs show.'
  },
  {
    id: 'digest-generates-top-10',
    label: 'Digest generates top 10 by score',
    tooltip: 'Generate digest, verify exactly 10 jobs sorted by match score.'
  },
  {
    id: 'digest-persists-day',
    label: 'Digest persists for the day',
    tooltip: 'Generate digest, refresh page, verify same digest loads (no regenerate button).'
  },
  {
    id: 'no-console-errors',
    label: 'No console errors on main pages',
    tooltip: 'Open browser console, navigate through Dashboard, Saved, Digest, Settings, verify no errors.'
  }
];

const STEP_ITEMS = [
  { id: 'step-1', label: 'Design System Created' },
  { id: 'step-2', label: 'Route Skeleton Implemented' },
  { id: 'step-3', label: 'Job Data & Rendering' },
  { id: 'step-4', label: 'Preference Logic & Match Scoring' },
  { id: 'step-5', label: 'Daily Digest Engine' },
  { id: 'step-6', label: 'Status Tracking' },
  { id: 'step-7', label: 'Test Checklist' },
  { id: 'step-8', label: 'Final Proof & Submission' }
];

// ——— Proof & Submission (localStorage) ———
function getProof() {
  try {
    const raw = localStorage.getItem(PROOF_KEY);
    return raw ? JSON.parse(raw) : { lovableLink: '', githubLink: '', deployedLink: '' };
  } catch (_) {
    return { lovableLink: '', githubLink: '', deployedLink: '' };
  }
}

function saveProof(proof) {
  localStorage.setItem(PROOF_KEY, JSON.stringify(proof));
}

function getStepCompletion() {
  try {
    const raw = localStorage.getItem(STEP_COMPLETION_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

function setStepCompletion(stepId, completed) {
  const completion = getStepCompletion();
  completion[stepId] = completed;
  localStorage.setItem(STEP_COMPLETION_KEY, JSON.stringify(completion));
}

function validateUrl(url) {
  if (!url) return false;
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch (_) {
    return false;
  }
}

function getProjectStatus() {
  const proof = getProof();
  const allTestsPassed = getAllTestsPassed();
  const allLinksProvided = proof.lovableLink && proof.githubLink && proof.deployedLink;
  const allLinksValid = validateUrl(proof.lovableLink) && validateUrl(proof.githubLink) && validateUrl(proof.deployedLink);

  if (allTestsPassed && allLinksProvided && allLinksValid) {
    return 'Shipped';
  } else if (proof.lovableLink || proof.githubLink || proof.deployedLink || !allTestsPassed) {
    return 'In Progress';
  }
  return 'Not Started';
}

function formatFinalSubmission() {
  const proof = getProof();
  return `------------------------------------------
Job Notification Tracker — Final Submission

Lovable Project:
${proof.lovableLink || '(Not provided)'}

GitHub Repository:
${proof.githubLink || '(Not provided)'}

Live Deployment:
${proof.deployedLink || '(Not provided)'}

Core Features:
- Intelligent match scoring
- Daily digest simulation
- Status tracking
- Test checklist enforced
------------------------------------------`;
}

// ——— Digest (localStorage) ———
function getDigestForDate(dateStr) {
  try {
    const key = getDigestKey(dateStr);
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function saveDigestForDate(dateStr, digest) {
  try {
    const key = getDigestKey(dateStr);
    localStorage.setItem(key, JSON.stringify(digest));
  } catch (_) {
    // Storage failed
  }
}

function generateDigest(jobs, preferences) {
  if (!preferences) return null;

  // Calculate match scores for all jobs
  const jobsWithScores = jobs.map((job) => ({
    ...job,
    matchScore: calculateMatchScore(job, preferences)
  }));

  // Filter jobs with match scores >= minMatchScore
  const matchingJobs = jobsWithScores.filter(
    (job) => job.matchScore !== null && job.matchScore >= preferences.minMatchScore
  );

  if (matchingJobs.length === 0) return null;

  // Sort: matchScore descending, then postedDaysAgo ascending
  matchingJobs.sort((a, b) => {
    const scoreDiff = (b.matchScore ?? 0) - (a.matchScore ?? 0);
    if (scoreDiff !== 0) return scoreDiff;
    return (a.postedDaysAgo ?? 99) - (b.postedDaysAgo ?? 99);
  });

  // Take top 10
  return matchingJobs.slice(0, 10);
}

function formatDigestAsText(digest, dateStr) {
  if (!digest || digest.length === 0) return '';

  const date = new Date(dateStr);
  const dateFormatted = date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  let text = `Top 10 Jobs For You — 9AM Digest\n`;
  text += `${dateFormatted}\n\n`;

  digest.forEach((job, index) => {
    text += `${index + 1}. ${job.title}\n`;
    text += `   Company: ${job.company}\n`;
    text += `   Location: ${job.location || '—'}\n`;
    text += `   Experience: ${job.experience || '—'}\n`;
    text += `   Match Score: ${job.matchScore}%\n`;
    text += `   Apply: ${job.applyUrl || '—'}\n\n`;
  });

  text += `This digest was generated based on your preferences.\n`;
  return text;
}

// ——— Filtering & sorting ———
function getFilteredJobs(jobs, filters, preferences) {
  let list = [...jobs];

  // Calculate match scores for all jobs if preferences exist
  const jobsWithScores = list.map((job) => ({
    ...job,
    matchScore: calculateMatchScore(job, preferences)
  }));

  // Apply filters (AND behavior)
  const kw = (filters.keyword || '').trim().toLowerCase();
  if (kw) {
    list = jobsWithScores.filter(
      (j) =>
        (j.title && j.title.toLowerCase().includes(kw)) ||
        (j.company && j.company.toLowerCase().includes(kw))
    );
  } else {
    list = jobsWithScores;
  }

  if (filters.location) {
    list = list.filter((j) => (j.location || '').toLowerCase() === filters.location.toLowerCase());
  }
  if (filters.mode) {
    list = list.filter((j) => (j.mode || '').toLowerCase() === filters.mode.toLowerCase());
  }
  if (filters.experience) {
    list = list.filter((j) => (j.experience || '').toLowerCase() === filters.experience.toLowerCase());
  }
  if (filters.source) {
    list = list.filter((j) => (j.source || '').toLowerCase() === filters.source.toLowerCase());
  }
  if (filters.status) {
    list = list.filter((j) => getJobStatus(j.id) === filters.status);
  }

  // Filter by match score threshold if enabled
  if (filters.showOnlyMatches && preferences && preferences.minMatchScore !== undefined) {
    list = list.filter((j) => j.matchScore !== null && j.matchScore >= preferences.minMatchScore);
  }

  // Sorting
  const sort = (filters.sort || 'latest').toLowerCase();
  if (sort === 'latest') {
    list.sort((a, b) => (a.postedDaysAgo ?? 99) - (b.postedDaysAgo ?? 99));
  } else if (sort === 'oldest') {
    list.sort((a, b) => (b.postedDaysAgo ?? 0) - (a.postedDaysAgo ?? 0));
  } else if (sort === 'matchscore') {
    list.sort((a, b) => {
      const aScore = a.matchScore ?? -1;
      const bScore = b.matchScore ?? -1;
      return bScore - aScore; // Descending
    });
  } else if (sort === 'salary') {
    list.sort((a, b) => {
      const extractSalary = (str) => {
        if (!str) return 0;
        const match = str.match(/(\d+)/);
        return match ? parseInt(match[1], 10) : 0;
      };
      return extractSalary(b.salaryRange) - extractSalary(a.salaryRange);
    });
  }

  return list;
}

function postedLabel(days) {
  if (days === 0) return 'Today';
  if (days === 1) return '1 day ago';
  return `${days} days ago`;
}

// ——— Match Score Calculation ———
function calculateMatchScore(job, preferences) {
  if (!preferences) return null;

  let score = 0;

  // +25 if any roleKeyword appears in job.title (case-insensitive)
  if (preferences.roleKeywords) {
    const keywords = preferences.roleKeywords.split(',').map((k) => k.trim().toLowerCase()).filter(Boolean);
    const titleLower = (job.title || '').toLowerCase();
    if (keywords.some((kw) => titleLower.includes(kw))) {
      score += 25;
    }
  }

  // +15 if any roleKeyword appears in job.description
  if (preferences.roleKeywords && job.description) {
    const keywords = preferences.roleKeywords.split(',').map((k) => k.trim().toLowerCase()).filter(Boolean);
    const descLower = (job.description || '').toLowerCase();
    if (keywords.some((kw) => descLower.includes(kw))) {
      score += 15;
    }
  }

  // +15 if job.location matches preferredLocations
  if (preferences.preferredLocations && preferences.preferredLocations.length > 0) {
    const jobLoc = (job.location || '').toLowerCase();
    if (preferences.preferredLocations.some((loc) => loc.toLowerCase() === jobLoc)) {
      score += 15;
    }
  }

  // +10 if job.mode matches preferredMode
  if (preferences.preferredMode && preferences.preferredMode.length > 0) {
    const jobMode = (job.mode || '').toLowerCase();
    if (preferences.preferredMode.some((mode) => mode.toLowerCase() === jobMode)) {
      score += 10;
    }
  }

  // +10 if job.experience matches experienceLevel
  if (preferences.experienceLevel) {
    const jobExp = (job.experience || '').toLowerCase();
    const prefExp = preferences.experienceLevel.toLowerCase();
    if (jobExp === prefExp || jobExp.includes(prefExp) || prefExp.includes(jobExp)) {
      score += 10;
    }
  }

  // +15 if overlap between job.skills and user.skills (any match)
  if (preferences.skills && job.skills && job.skills.length > 0) {
    const userSkills = preferences.skills.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    const jobSkills = job.skills.map((s) => (s || '').toLowerCase());
    if (userSkills.some((us) => jobSkills.some((js) => js.includes(us) || us.includes(js)))) {
      score += 15;
    }
  }

  // +5 if postedDaysAgo <= 2
  if (job.postedDaysAgo !== undefined && job.postedDaysAgo <= 2) {
    score += 5;
  }

  // +5 if source is LinkedIn
  if ((job.source || '').toLowerCase() === 'linkedin') {
    score += 5;
  }

  // Cap score at 100
  return Math.min(score, 100);
}

function getMatchScoreBadgeClass(score) {
  if (score === null || score === undefined) return '';
  if (score >= 80) return 'kn-match-badge--high';
  if (score >= 60) return 'kn-match-badge--medium';
  if (score >= 40) return 'kn-match-badge--low';
  return 'kn-match-badge--very-low';
}

function getMatchScoreBadgeText(score) {
  if (score === null || score === undefined) return '';
  return `${score}% match`;
}

// ——— Options for filter dropdowns (from JOBS_DATA) ———
function getFilterOptions() {
  const jobs = typeof JOBS_DATA !== 'undefined' ? JOBS_DATA : [];
  const locations = [...new Set(jobs.map((j) => j.location).filter(Boolean))].sort();
  const modes = [...new Set(jobs.map((j) => j.mode).filter(Boolean))].sort();
  const expSet = new Set(jobs.map((j) => j.experience).filter(Boolean));
  ['Fresher', '0-1', '1-3', '3-5'].forEach((e) => expSet.add(e));
  const experiences = [...expSet].sort();
  const sources = [...new Set(jobs.map((j) => j.source).filter(Boolean))].sort();
  return { locations, modes, experiences, sources };
}

// ——— Job card HTML ———
function jobCardHtml(job, isSaved, matchScore = null) {
  const saved = isSaved ? ' kn-job-card__save--saved' : '';
  const matchBadge = matchScore !== null && matchScore !== undefined
    ? `<span class="kn-match-badge ${getMatchScoreBadgeClass(matchScore)}">${getMatchScoreBadgeText(matchScore)}</span>`
    : '';
  const currentStatus = getJobStatus(job.id);
  const statusClass = `kn-status-badge--${currentStatus.toLowerCase().replace(/\s+/g, '-')}`;
  
  return `
    <article class="kn-card kn-job-card" data-job-id="${job.id}">
      <div class="kn-job-card__header">
        <h3 class="kn-job-card__title">${escapeHtml(job.title)}</h3>
        <div class="kn-job-card__badges">
          ${matchBadge}
          <span class="kn-job-card__source kn-job-card__source--${(job.source || '').toLowerCase()}">${escapeHtml(job.source || '')}</span>
        </div>
      </div>
      <p class="kn-job-card__company">${escapeHtml(job.company)}</p>
      <p class="kn-job-card__meta">${escapeHtml(job.location || '')} · ${escapeHtml(job.mode || '')}</p>
      <p class="kn-job-card__meta">Experience: ${escapeHtml(job.experience || '—')}</p>
      <p class="kn-job-card__salary">${escapeHtml(job.salaryRange || '—')}</p>
      <p class="kn-job-card__posted">${postedLabel(job.postedDaysAgo)}</p>
      <div class="kn-job-card__status-group">
        <label class="kn-job-card__status-label">Status:</label>
        <select class="kn-job-card__status-select" data-job-id="${job.id}">
          <option value="Not Applied"${currentStatus === 'Not Applied' ? ' selected' : ''}>Not Applied</option>
          <option value="Applied"${currentStatus === 'Applied' ? ' selected' : ''}>Applied</option>
          <option value="Rejected"${currentStatus === 'Rejected' ? ' selected' : ''}>Rejected</option>
          <option value="Selected"${currentStatus === 'Selected' ? ' selected' : ''}>Selected</option>
        </select>
        <span class="kn-status-badge ${statusClass}">${escapeHtml(currentStatus)}</span>
      </div>
      <div class="kn-job-card__actions">
        <button type="button" class="kn-btn kn-btn--secondary kn-job-card__view">View</button>
        <button type="button" class="kn-btn kn-btn--secondary kn-job-card__save${saved}">${isSaved ? 'Saved' : 'Save'}</button>
        <a href="${escapeHtml(job.applyUrl || '#')}" target="_blank" rel="noopener" class="kn-btn kn-btn--primary kn-job-card__apply">Apply</a>
      </div>
    </article>
  `;
}

function escapeHtml(s) {
  if (s == null) return '';
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
}

// ——— Filter bar HTML ———
function filterBarHtml(options, current, preferences) {
  const { locations, modes, experiences, sources } = options;
  const opt = (val, label) => `<option value="${escapeHtml(val || '')}"${current === val ? ' selected' : ''}>${escapeHtml(label || val || 'All')}</option>`;
  const hasPreferences = preferences !== null;
  const showOnlyMatches = current.showOnlyMatches || false;

  return `
    <div class="kn-filters">
      ${hasPreferences ? `
      <div class="kn-filters__toggle-row">
        <label class="kn-filters__toggle-label">
          <input type="checkbox" class="kn-filters__toggle" data-filter="showOnlyMatches" ${showOnlyMatches ? 'checked' : ''}>
          <span>Show only jobs above my threshold</span>
        </label>
      </div>
      ` : ''}
      <div class="kn-filters__row">
        <input type="text" class="kn-input kn-filters__keyword" placeholder="Search title or company" value="${escapeHtml(current.keyword || '')}" data-filter="keyword">
        <select class="kn-input kn-filters__select" data-filter="location">
          <option value="">All locations</option>
          ${locations.map((l) => opt(l, l)).join('')}
        </select>
        <select class="kn-input kn-filters__select" data-filter="mode">
          <option value="">All modes</option>
          ${modes.map((m) => opt(m, m)).join('')}
        </select>
        <select class="kn-input kn-filters__select" data-filter="experience">
          <option value="">All experience</option>
          ${experiences.map((e) => opt(e, e)).join('')}
        </select>
        <select class="kn-input kn-filters__select" data-filter="source">
          <option value="">All sources</option>
          ${sources.map((s) => opt(s, s)).join('')}
        </select>
        <select class="kn-input kn-filters__select" data-filter="status">
          <option value="">All</option>
          <option value="Not Applied"${current.status === 'Not Applied' ? ' selected' : ''}>Not Applied</option>
          <option value="Applied"${current.status === 'Applied' ? ' selected' : ''}>Applied</option>
          <option value="Rejected"${current.status === 'Rejected' ? ' selected' : ''}>Rejected</option>
          <option value="Selected"${current.status === 'Selected' ? ' selected' : ''}>Selected</option>
        </select>
        <select class="kn-input kn-filters__select" data-filter="sort">
          <option value="latest"${current.sort === 'latest' ? ' selected' : ''}>Latest</option>
          <option value="oldest"${current.sort === 'oldest' ? ' selected' : ''}>Oldest</option>
          <option value="matchScore"${current.sort === 'matchScore' ? ' selected' : ''}>Match Score</option>
          <option value="salary"${current.sort === 'salary' ? ' selected' : ''}>Salary</option>
        </select>
      </div>
    </div>
  `;
}

// ——— Modal ———
function openModal(job) {
  const modal = document.getElementById('job-modal');
  const title = document.getElementById('modal-title');
  const company = document.getElementById('modal-company');
  const skills = document.getElementById('modal-skills');
  const description = document.getElementById('modal-description');
  if (!modal || !title || !company || !skills || !description) return;

  title.textContent = job.title || '';
  company.textContent = job.company || '';
  description.textContent = job.description || '';
  skills.innerHTML = (job.skills || []).length
    ? job.skills.map((s) => `<span class="kn-modal__skill">${escapeHtml(s)}</span>`).join('')
    : '—';

  modal.classList.add('kn-modal--open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  const modal = document.getElementById('job-modal');
  if (modal) {
    modal.classList.remove('kn-modal--open');
    modal.setAttribute('aria-hidden', 'true');
  }
}

// ——— Page renderers ———
function renderLandingPage() {
  return `
    <div class="kn-landing">
      <h1 class="kn-landing__headline">Stop Missing The Right Jobs.</h1>
      <p class="kn-landing__subtext">Precision-matched job discovery delivered daily at 9AM.</p>
      <a href="#/settings" class="kn-btn kn-btn--primary kn-landing__cta">Start Tracking</a>
    </div>
  `;
}

function renderSettingsPage() {
  const prefs = getPreferences() || getDefaultPreferences();
  const jobs = typeof JOBS_DATA !== 'undefined' ? JOBS_DATA : [];
  const allLocations = [...new Set(jobs.map((j) => j.location).filter(Boolean))].sort();
  const locationOpts = allLocations.map((loc) => `<option value="${escapeHtml(loc)}"${prefs.preferredLocations.includes(loc) ? ' selected' : ''}>${escapeHtml(loc)}</option>`).join('');

  return `
    <div class="kn-settings">
      <h1 class="kn-page__heading">Settings</h1>
      <p class="kn-page__subtext">Configure your job preferences to receive precision-matched notifications.</p>
      
      <form class="kn-settings__form" id="preferences-form">
        <div class="kn-settings__field">
          <label class="kn-settings__label" for="role-keywords">Role Keywords</label>
          <input type="text" class="kn-input" id="role-keywords" placeholder="e.g. Software Engineer, Product Manager" value="${escapeHtml(prefs.roleKeywords || '')}">
          <p class="kn-settings__hint">Comma-separated keywords that appear in job titles</p>
        </div>
        
        <div class="kn-settings__field">
          <label class="kn-settings__label" for="preferred-locations">Preferred Locations</label>
          <select class="kn-input" id="preferred-locations" multiple size="5">
            ${locationOpts}
          </select>
          <p class="kn-settings__hint">Hold Ctrl/Cmd to select multiple locations</p>
        </div>
        
        <div class="kn-settings__field">
          <label class="kn-settings__label">Preferred Mode</label>
          <div class="kn-settings__checkboxes">
            <label class="kn-settings__checkbox-label">
              <input type="checkbox" name="preferred-mode" value="Remote" ${prefs.preferredMode.includes('Remote') ? 'checked' : ''}>
              <span>Remote</span>
            </label>
            <label class="kn-settings__checkbox-label">
              <input type="checkbox" name="preferred-mode" value="Hybrid" ${prefs.preferredMode.includes('Hybrid') ? 'checked' : ''}>
              <span>Hybrid</span>
            </label>
            <label class="kn-settings__checkbox-label">
              <input type="checkbox" name="preferred-mode" value="Onsite" ${prefs.preferredMode.includes('Onsite') ? 'checked' : ''}>
              <span>Onsite</span>
            </label>
          </div>
        </div>
        
        <div class="kn-settings__field">
          <label class="kn-settings__label" for="experience-level">Experience Level</label>
          <select class="kn-input" id="experience-level">
            <option value="">Select experience level</option>
            <option value="Fresher"${prefs.experienceLevel === 'Fresher' ? ' selected' : ''}>Fresher</option>
            <option value="0-1"${prefs.experienceLevel === '0-1' ? ' selected' : ''}>0-1 years</option>
            <option value="1-3"${prefs.experienceLevel === '1-3' ? ' selected' : ''}>1-3 years</option>
            <option value="3-5"${prefs.experienceLevel === '3-5' ? ' selected' : ''}>3-5 years</option>
          </select>
        </div>
        
        <div class="kn-settings__field">
          <label class="kn-settings__label" for="skills">Skills</label>
          <input type="text" class="kn-input" id="skills" placeholder="e.g. React, Python, Java" value="${escapeHtml(prefs.skills || '')}">
          <p class="kn-settings__hint">Comma-separated skills you want in job requirements</p>
        </div>
        
        <div class="kn-settings__field">
          <label class="kn-settings__label" for="min-match-score">Minimum Match Score: <span id="min-match-score-value">${prefs.minMatchScore || 40}</span></label>
          <input type="range" class="kn-input kn-settings__slider" id="min-match-score" min="0" max="100" value="${prefs.minMatchScore || 40}">
          <p class="kn-settings__hint">Only show jobs with match score above this threshold</p>
        </div>
        
        <button type="submit" class="kn-btn kn-btn--primary">Save Preferences</button>
      </form>
    </div>
  `;
}

// Filter state for dashboard (persist in memory for session)
let dashboardFilters = {
  keyword: '',
  location: '',
  mode: '',
  experience: '',
  source: '',
  status: '',
  sort: 'latest',
  showOnlyMatches: false
};

function getDashboardFiltersFromInputs() {
  const container = document.getElementById('page-content');
  if (!container) return dashboardFilters;
  const keywordEl = container.querySelector('.kn-filters__keyword');
  const selects = container.querySelectorAll('.kn-filters__select[data-filter]');
  const toggleEl = container.querySelector('.kn-filters__toggle[data-filter="showOnlyMatches"]');
  const next = { ...dashboardFilters };
  if (keywordEl) next.keyword = keywordEl.value || '';
  selects.forEach((el) => {
    const key = el.getAttribute('data-filter');
    if (key) next[key] = el.value || '';
  });
  if (toggleEl) next.showOnlyMatches = toggleEl.checked || false;
  return next;
}

function renderDashboardPage() {
  const jobs = typeof JOBS_DATA !== 'undefined' ? JOBS_DATA : [];
  const preferences = getPreferences();
  const options = getFilterOptions();
  const filtered = getFilteredJobs(jobs, dashboardFilters, preferences);
  const savedIds = getSavedIds();

  let cardsHtml = '';
  let bannerHtml = '';

  if (!preferences) {
    bannerHtml = `
      <div class="kn-banner kn-banner--info">
        <p class="kn-banner__message">Set your preferences to activate intelligent matching.</p>
        <a href="#/settings" class="kn-btn kn-btn--secondary kn-banner__action">Go to Settings</a>
      </div>
    `;
  }

  if (filtered.length === 0) {
    if (dashboardFilters.showOnlyMatches && preferences) {
      cardsHtml = '<div class="kn-empty-state"><p class="kn-empty-state__message">No roles match your criteria. Adjust filters or lower threshold.</p></div>';
    } else {
      cardsHtml = '<div class="kn-empty-state"><p class="kn-empty-state__message">No jobs match your filters.</p></div>';
    }
  } else {
    cardsHtml = filtered.map((j) => jobCardHtml(j, savedIds.includes(j.id), j.matchScore)).join('');
  }

  return `
    <div class="kn-dashboard">
      <h1 class="kn-page__heading">Dashboard</h1>
      <p class="kn-page__subtext">Browse and filter jobs. Save ones you like and apply when ready.</p>
      ${bannerHtml}
      ${filterBarHtml(options, dashboardFilters, preferences)}
      <div class="kn-job-list">${cardsHtml}</div>
    </div>
  `;
}

function renderSavedPage() {
  const jobs = typeof JOBS_DATA !== 'undefined' ? JOBS_DATA : [];
  const preferences = getPreferences();
  const savedIds = getSavedIds();
  const savedJobs = jobs.filter((j) => savedIds.includes(j.id));

  // Calculate match scores for saved jobs
  const savedJobsWithScores = savedJobs.map((job) => ({
    ...job,
    matchScore: calculateMatchScore(job, preferences)
  }));

  const cardsHtml =
    savedJobsWithScores.length > 0
      ? savedJobsWithScores.map((j) => jobCardHtml(j, true, j.matchScore)).join('')
      : `
    <div class="kn-empty-state">
      <p class="kn-empty-state__message">No saved jobs yet. Save jobs from the Dashboard to see them here.</p>
    </div>
  `;

  return `
    <div class="kn-saved-page">
      <h1 class="kn-page__heading">Saved</h1>
      <p class="kn-page__subtext">Jobs you saved for later.</p>
      <div class="kn-job-list">${cardsHtml}</div>
    </div>
  `;
}

function renderDigestPage() {
  const preferences = getPreferences();
  const todayStr = getTodayDateString();
  const existingDigest = getDigestForDate(todayStr);

  // If no preferences, show blocking message
  if (!preferences) {
    return `
      <div class="kn-digest">
        <h1 class="kn-page__heading">Digest</h1>
        <div class="kn-digest__blocking">
          <p class="kn-digest__blocking-message">Set preferences to generate a personalized digest.</p>
          <a href="#/settings" class="kn-btn kn-btn--primary">Go to Settings</a>
        </div>
      </div>
    `;
  }

  const jobs = typeof JOBS_DATA !== 'undefined' ? JOBS_DATA : [];
  const digest = existingDigest || null;

  // Format date for display
  const date = new Date(todayStr);
  const dateFormatted = date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  let digestHtml = '';

  if (!digest || digest.length === 0) {
    digestHtml = `
      <div class="kn-digest__empty">
        <p class="kn-digest__empty-message">No matching roles today. Check again tomorrow.</p>
      </div>
    `;
  } else {
    digestHtml = `
      <div class="kn-digest__card">
        <div class="kn-digest__header">
          <h2 class="kn-digest__title">Top 10 Jobs For You — 9AM Digest</h2>
          <p class="kn-digest__date">${dateFormatted}</p>
        </div>
        <div class="kn-digest__jobs">
          ${digest.map((job, index) => `
            <div class="kn-digest__job">
              <div class="kn-digest__job-header">
                <h3 class="kn-digest__job-title">${index + 1}. ${escapeHtml(job.title)}</h3>
                <span class="kn-match-badge ${getMatchScoreBadgeClass(job.matchScore)}">${getMatchScoreBadgeText(job.matchScore)}</span>
              </div>
              <p class="kn-digest__job-company">${escapeHtml(job.company)}</p>
              <div class="kn-digest__job-meta">
                <span>${escapeHtml(job.location || '—')}</span>
                <span>•</span>
                <span>${escapeHtml(job.experience || '—')}</span>
              </div>
              <a href="${escapeHtml(job.applyUrl || '#')}" target="_blank" rel="noopener" class="kn-btn kn-btn--primary kn-digest__apply">Apply</a>
            </div>
          `).join('')}
        </div>
        <div class="kn-digest__footer">
          <p class="kn-digest__footer-text">This digest was generated based on your preferences.</p>
        </div>
      </div>
    `;
  }

  return `
    <div class="kn-digest">
      <h1 class="kn-page__heading">Digest</h1>
      <p class="kn-page__subtext">Your daily job digest delivered at 9AM.</p>
      ${!existingDigest ? `
        <div class="kn-digest__actions-top">
          <button type="button" class="kn-btn kn-btn--primary" id="generate-digest-btn">Generate Today's 9AM Digest (Simulated)</button>
        </div>
      ` : ''}
      ${digestHtml}
      ${digest && digest.length > 0 ? `
        <div class="kn-digest__actions-bottom">
          <button type="button" class="kn-btn kn-btn--secondary" id="copy-digest-btn">Copy Digest to Clipboard</button>
          <a href="#" class="kn-btn kn-btn--secondary" id="email-digest-btn">Create Email Draft</a>
        </div>
        <p class="kn-digest__demo-note">Demo Mode: Daily 9AM trigger simulated manually.</p>
      ` : ''}
      ${renderRecentStatusUpdates()}
    </div>
  `;
}

function renderRecentStatusUpdates() {
  const updates = getRecentStatusUpdates(10);
  if (updates.length === 0) return '';

  const jobs = typeof JOBS_DATA !== 'undefined' ? JOBS_DATA : [];
  
  const updatesHtml = updates.map((update) => {
    const job = jobs.find((j) => j.id === update.jobId);
    if (!job) return '';
    
    const date = new Date(update.date);
    const dateFormatted = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const statusClass = `kn-status-badge--${update.status.toLowerCase().replace(/\s+/g, '-')}`;
    
    return `
      <div class="kn-status-update">
        <div class="kn-status-update__header">
          <h4 class="kn-status-update__title">${escapeHtml(job.title)}</h4>
          <span class="kn-status-badge ${statusClass}">${escapeHtml(update.status)}</span>
        </div>
        <p class="kn-status-update__company">${escapeHtml(job.company)}</p>
        <p class="kn-status-update__date">${dateFormatted}</p>
      </div>
    `;
  }).filter(Boolean).join('');

  if (!updatesHtml) return '';

  return `
    <div class="kn-digest__status-updates">
      <h2 class="kn-digest__section-title">Recent Status Updates</h2>
      <div class="kn-status-updates-list">
        ${updatesHtml}
      </div>
    </div>
  `;
}

function renderProofPage() {
  return `
    <div class="kn-empty-state">
      <h1 class="kn-page__heading">Proof</h1>
      <p class="kn-empty-state__message">Artifact collection will be available here.</p>
    </div>
  `;
}

function renderTestPage() {
  const checklist = getTestChecklist();
  const passedCount = TEST_ITEMS.filter((item) => checklist[item.id] === true).length;
  const allPassed = getAllTestsPassed();

  const checklistHtml = TEST_ITEMS.map((item) => {
    const checked = checklist[item.id] === true;
    return `
      <div class="kn-test-item">
        <label class="kn-test-item__label">
          <input type="checkbox" class="kn-test-item__checkbox" data-test-id="${item.id}" ${checked ? 'checked' : ''}>
          <span class="kn-test-item__text">${escapeHtml(item.label)}</span>
        </label>
        <span class="kn-test-item__tooltip" title="${escapeHtml(item.tooltip)}">ℹ️</span>
      </div>
    `;
  }).join('');

  return `
    <div class="kn-test-checklist">
      <h1 class="kn-page__heading">Test Checklist</h1>
      <p class="kn-page__subtext">Verify all functionality before shipping.</p>
      
      <div class="kn-test-summary">
        <div class="kn-test-summary__score">
          <span class="kn-test-summary__label">Tests Passed:</span>
          <span class="kn-test-summary__value ${allPassed ? 'kn-test-summary__value--all' : ''}">${passedCount} / ${TEST_ITEMS.length}</span>
        </div>
        ${!allPassed ? `
          <div class="kn-test-summary__warning">
            <p class="kn-test-summary__warning-text">Resolve all issues before shipping.</p>
          </div>
        ` : ''}
      </div>

      <div class="kn-test-checklist__list">
        ${checklistHtml}
      </div>

      <div class="kn-test-checklist__actions">
        <button type="button" class="kn-btn kn-btn--secondary" id="reset-test-status-btn">Reset Test Status</button>
      </div>
    </div>
  `;
}

function renderShipPage() {
  const allPassed = getAllTestsPassed();
  const projectStatus = getProjectStatus();

  if (!allPassed) {
    return `
      <div class="kn-ship-locked">
        <h1 class="kn-page__heading">Ship</h1>
        <div class="kn-ship-locked__content">
          <p class="kn-ship-locked__message">All tests must pass before shipping.</p>
          <p class="kn-ship-locked__subtext">Complete the test checklist to unlock this page.</p>
          <a href="#/jt/07-test" class="kn-btn kn-btn--primary">Go to Test Checklist</a>
        </div>
      </div>
    `;
  }

  const statusClass = `kn-project-status--${projectStatus.toLowerCase().replace(/\s+/g, '-')}`;
  const shippedMessage = projectStatus === 'Shipped' ? '<p class="kn-ship__success-message">Project 1 Shipped Successfully.</p>' : '';

  return `
    <div class="kn-ship">
      <h1 class="kn-page__heading">Ship</h1>
      <p class="kn-page__subtext">All tests passed. Ready to ship!</p>
      <div class="kn-ship__status-badge">
        <span class="kn-project-status ${statusClass}">${projectStatus}</span>
      </div>
      ${shippedMessage}
      <div class="kn-ship__content">
        <p class="kn-ship__message">Your Job Notification Tracker is ready for deployment.</p>
        ${projectStatus !== 'Shipped' ? '<p class="kn-ship__hint">Complete proof submission to mark as shipped.</p>' : ''}
      </div>
    </div>
  `;
}

function renderFinalProofPage() {
  const proof = getProof();
  const stepCompletion = getStepCompletion();
  const projectStatus = getProjectStatus();
  const allTestsPassed = getAllTestsPassed();
  const statusClass = `kn-project-status--${projectStatus.toLowerCase().replace(/\s+/g, '-')}`;

  // Auto-complete steps based on features
  const autoSteps = {
    'step-1': true, // Design system always exists
    'step-2': true, // Routes exist
    'step-3': true, // Jobs data exists
    'step-4': true, // Match scoring exists
    'step-5': true, // Digest exists
    'step-6': true, // Status tracking exists
    'step-7': allTestsPassed, // Test checklist
    'step-8': projectStatus === 'Shipped' // Final proof
  };

  const stepsHtml = STEP_ITEMS.map((step) => {
    const completed = stepCompletion[step.id] !== undefined ? stepCompletion[step.id] : autoSteps[step.id];
    return `
      <div class="kn-step-item">
        <label class="kn-step-item__label">
          <input type="checkbox" class="kn-step-item__checkbox" data-step-id="${step.id}" ${completed ? 'checked' : ''}>
          <span class="kn-step-item__text">${escapeHtml(step.label)}</span>
        </label>
        <span class="kn-step-item__status">${completed ? 'Completed' : 'Pending'}</span>
      </div>
    `;
  }).join('');

  const lovableValid = !proof.lovableLink || validateUrl(proof.lovableLink);
  const githubValid = !proof.githubLink || validateUrl(proof.githubLink);
  const deployedValid = !proof.deployedLink || validateUrl(proof.deployedLink);

  return `
    <div class="kn-final-proof">
      <h1 class="kn-page__heading">Project 1 — Job Notification Tracker</h1>
      
      <div class="kn-proof-status">
        <span class="kn-project-status ${statusClass}">${projectStatus}</span>
      </div>

      <div class="kn-proof-section">
        <h2 class="kn-proof-section__title">A) Step Completion Summary</h2>
        <div class="kn-steps-list">
          ${stepsHtml}
        </div>
      </div>

      <div class="kn-proof-section">
        <h2 class="kn-proof-section__title">B) Artifact Collection</h2>
        <div class="kn-proof-inputs">
          <div class="kn-proof-input">
            <label class="kn-proof-input__label" for="lovable-link">Lovable Project Link</label>
            <input type="url" class="kn-input kn-proof-input__field ${!lovableValid ? 'kn-input--error' : ''}" id="lovable-link" placeholder="https://lovable.dev/project/..." value="${escapeHtml(proof.lovableLink || '')}">
            ${!lovableValid ? '<p class="kn-proof-input__error">Please enter a valid URL</p>' : ''}
          </div>
          
          <div class="kn-proof-input">
            <label class="kn-proof-input__label" for="github-link">GitHub Repository Link</label>
            <input type="url" class="kn-input kn-proof-input__field ${!githubValid ? 'kn-input--error' : ''}" id="github-link" placeholder="https://github.com/..." value="${escapeHtml(proof.githubLink || '')}">
            ${!githubValid ? '<p class="kn-proof-input__error">Please enter a valid URL</p>' : ''}
          </div>
          
          <div class="kn-proof-input">
            <label class="kn-proof-input__label" for="deployed-link">Deployed URL (Vercel or equivalent)</label>
            <input type="url" class="kn-input kn-proof-input__field ${!deployedValid ? 'kn-input--error' : ''}" id="deployed-link" placeholder="https://your-app.vercel.app" value="${escapeHtml(proof.deployedLink || '')}">
            ${!deployedValid ? '<p class="kn-proof-input__error">Please enter a valid URL</p>' : ''}
          </div>
        </div>
      </div>

      <div class="kn-proof-actions">
        <button type="button" class="kn-btn kn-btn--primary" id="copy-submission-btn">Copy Final Submission</button>
      </div>

      ${projectStatus === 'Shipped' ? '<p class="kn-proof-success">Project 1 Shipped Successfully.</p>' : ''}
    </div>
  `;
}

function renderPage(route) {
  const pageTitle = routes[route] || 'Home';
  const pageContent = document.getElementById('page-content');

  if (pageContent) {
    let html = '';
    switch (route) {
      case '/':
        html = renderLandingPage();
        pageContent.classList.add('kn-page--landing');
        break;
      case '/settings':
        html = renderSettingsPage();
        pageContent.classList.remove('kn-page--landing');
        pageContent.classList.remove('kn-page--dashboard');
        break;
      case '/dashboard':
        html = renderDashboardPage();
        pageContent.classList.remove('kn-page--landing');
        pageContent.classList.add('kn-page--dashboard');
        break;
      case '/saved':
        html = renderSavedPage();
        pageContent.classList.remove('kn-page--landing');
        pageContent.classList.add('kn-page--dashboard');
        break;
      case '/digest':
        html = renderDigestPage();
        pageContent.classList.remove('kn-page--landing');
        pageContent.classList.remove('kn-page--dashboard');
        break;
      case '/proof':
        html = renderProofPage();
        pageContent.classList.remove('kn-page--landing');
        pageContent.classList.remove('kn-page--dashboard');
        break;
      case '/jt/07-test':
        html = renderTestPage();
        pageContent.classList.remove('kn-page--landing');
        pageContent.classList.remove('kn-page--dashboard');
        break;
      case '/jt/08-ship':
        html = renderShipPage();
        pageContent.classList.remove('kn-page--landing');
        pageContent.classList.remove('kn-page--dashboard');
        break;
      case '/jt/proof':
        html = renderFinalProofPage();
        pageContent.classList.remove('kn-page--landing');
        pageContent.classList.remove('kn-page--dashboard');
        break;
      default:
        html = renderLandingPage();
        pageContent.classList.add('kn-page--landing');
    }
    pageContent.innerHTML = html;
  }

  const navLinks = document.querySelectorAll('.kn-nav__link');
  navLinks.forEach((link) => {
    const linkRoute = link.getAttribute('data-route');
    link.classList.toggle('kn-nav__link--active', linkRoute === route);
  });

  const nav = document.querySelector('.kn-nav');
  if (nav) nav.style.display = route === '/' ? 'none' : 'block';

  document.title = `${pageTitle} — Job Notification Tracker`;

  attachPageListeners(route);
}

function attachPageListeners(route) {
  const container = document.getElementById('page-content');
  if (!container) return;

  if (route === '/dashboard') {
    const keywordEl = container.querySelector('.kn-filters__keyword');
    const selectEls = container.querySelectorAll('.kn-filters__select[data-filter]');
    const toggleEl = container.querySelector('.kn-filters__toggle[data-filter="showOnlyMatches"]');

    const applyFilters = () => {
      dashboardFilters = getDashboardFiltersFromInputs();
      renderPage('/dashboard');
    };

    if (keywordEl) keywordEl.addEventListener('input', applyFilters);
    selectEls.forEach((el) => el.addEventListener('change', applyFilters));
    if (toggleEl) toggleEl.addEventListener('change', applyFilters);
  }

  if (route === '/settings') {
    const form = container.querySelector('#preferences-form');
    const slider = container.querySelector('#min-match-score');
    const sliderValue = container.querySelector('#min-match-score-value');

    if (slider && sliderValue) {
      slider.addEventListener('input', (e) => {
        sliderValue.textContent = e.target.value;
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const roleKeywords = container.querySelector('#role-keywords')?.value || '';
        const locationSelect = container.querySelector('#preferred-locations');
        const preferredLocations = locationSelect ? Array.from(locationSelect.selectedOptions).map((opt) => opt.value) : [];
        const modeCheckboxes = container.querySelectorAll('input[name="preferred-mode"]:checked');
        const preferredMode = Array.from(modeCheckboxes).map((cb) => cb.value);
        const experienceLevel = container.querySelector('#experience-level')?.value || '';
        const skills = container.querySelector('#skills')?.value || '';
        const minMatchScore = parseInt(container.querySelector('#min-match-score')?.value || '40', 10);

        const prefs = {
          roleKeywords,
          preferredLocations,
          preferredMode,
          experienceLevel,
          skills,
          minMatchScore
        };

        savePreferences(prefs);
        window.location.hash = '/dashboard';
      });
    }
  }

  if (route === '/digest') {
    const generateBtn = container.querySelector('#generate-digest-btn');
    const copyBtn = container.querySelector('#copy-digest-btn');
    const emailBtn = container.querySelector('#email-digest-btn');

    if (generateBtn) {
      generateBtn.addEventListener('click', () => {
        const preferences = getPreferences();
        if (!preferences) return;

        const jobs = typeof JOBS_DATA !== 'undefined' ? JOBS_DATA : [];
        const digest = generateDigest(jobs, preferences);

        if (digest && digest.length > 0) {
          const todayStr = getTodayDateString();
          saveDigestForDate(todayStr, digest);
          renderPage('/digest');
        } else {
          // No matches found
          const todayStr = getTodayDateString();
          saveDigestForDate(todayStr, []);
          renderPage('/digest');
        }
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const todayStr = getTodayDateString();
        const digest = getDigestForDate(todayStr);
        if (!digest || digest.length === 0) return;

        const text = formatDigestAsText(digest, todayStr);
        navigator.clipboard.writeText(text).then(() => {
          copyBtn.textContent = 'Copied!';
          setTimeout(() => {
            copyBtn.textContent = 'Copy Digest to Clipboard';
          }, 2000);
        }).catch(() => {
          // Fallback for older browsers
          const textarea = document.createElement('textarea');
          textarea.value = text;
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
          copyBtn.textContent = 'Copied!';
          setTimeout(() => {
            copyBtn.textContent = 'Copy Digest to Clipboard';
          }, 2000);
        });
      });
    }

    if (emailBtn) {
      emailBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const todayStr = getTodayDateString();
        const digest = getDigestForDate(todayStr);
        if (!digest || digest.length === 0) return;

        const text = formatDigestAsText(digest, todayStr);
        const subject = encodeURIComponent('My 9AM Job Digest');
        const body = encodeURIComponent(text);
        const mailtoLink = `mailto:?subject=${subject}&body=${body}`;
        window.location.href = mailtoLink;
      });
    }
  }

  if (route === '/jt/07-test') {
    const checkboxes = container.querySelectorAll('.kn-test-item__checkbox');
    const resetBtn = container.querySelector('#reset-test-status-btn');

    checkboxes.forEach((checkbox) => {
      checkbox.addEventListener('change', (e) => {
        const testId = e.target.getAttribute('data-test-id');
        const checked = e.target.checked;
        setTestChecklistItem(testId, checked);
        renderPage('/jt/07-test');
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        resetTestChecklist();
        renderPage('/jt/07-test');
      });
    }
  }

  if (route === '/jt/proof') {
    const lovableInput = container.querySelector('#lovable-link');
    const githubInput = container.querySelector('#github-link');
    const deployedInput = container.querySelector('#deployed-link');
    const copyBtn = container.querySelector('#copy-submission-btn');
    const stepCheckboxes = container.querySelectorAll('.kn-step-item__checkbox');

    const saveProofInputs = () => {
      const proof = {
        lovableLink: lovableInput?.value || '',
        githubLink: githubInput?.value || '',
        deployedLink: deployedInput?.value || ''
      };
      saveProof(proof);
      renderPage('/jt/proof');
    };

    if (lovableInput) {
      lovableInput.addEventListener('blur', saveProofInputs);
      lovableInput.addEventListener('input', () => {
        const valid = !lovableInput.value || validateUrl(lovableInput.value);
        lovableInput.classList.toggle('kn-input--error', !valid);
      });
    }

    if (githubInput) {
      githubInput.addEventListener('blur', saveProofInputs);
      githubInput.addEventListener('input', () => {
        const valid = !githubInput.value || validateUrl(githubInput.value);
        githubInput.classList.toggle('kn-input--error', !valid);
      });
    }

    if (deployedInput) {
      deployedInput.addEventListener('blur', saveProofInputs);
      deployedInput.addEventListener('input', () => {
        const valid = !deployedInput.value || validateUrl(deployedInput.value);
        deployedInput.classList.toggle('kn-input--error', !valid);
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const text = formatFinalSubmission();
        navigator.clipboard.writeText(text).then(() => {
          copyBtn.textContent = 'Copied!';
          setTimeout(() => {
            copyBtn.textContent = 'Copy Final Submission';
          }, 2000);
        }).catch(() => {
          // Fallback
          const textarea = document.createElement('textarea');
          textarea.value = text;
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
          copyBtn.textContent = 'Copied!';
          setTimeout(() => {
            copyBtn.textContent = 'Copy Final Submission';
          }, 2000);
        });
      });
    }

    stepCheckboxes.forEach((checkbox) => {
      checkbox.addEventListener('change', (e) => {
        const stepId = e.target.getAttribute('data-step-id');
        setStepCompletion(stepId, e.target.checked);
        renderPage('/jt/proof');
      });
    });
  }
}

function showToast(message) {
  const toast = document.getElementById('toast');
  const toastContent = document.getElementById('toast-content');
  if (!toast || !toastContent) return;

  toastContent.textContent = message;
  toast.classList.add('kn-toast--show');

  setTimeout(() => {
    toast.classList.remove('kn-toast--show');
  }, 3000);
}

function initJobCardDelegation() {
  const container = document.getElementById('page-content');
  if (!container) return;

  container.addEventListener('click', (e) => {
    const card = e.target.closest('.kn-job-card');
    if (!card) return;

    const jobId = parseInt(card.getAttribute('data-job-id'), 10);
    const jobs = typeof JOBS_DATA !== 'undefined' ? JOBS_DATA : [];
    const job = jobs.find((j) => j.id === jobId);
    if (!job) return;

    if (e.target.classList.contains('kn-job-card__view')) {
      e.preventDefault();
      openModal(job);
      return;
    }

    if (e.target.classList.contains('kn-job-card__save')) {
      e.preventDefault();
      const savedIds = getSavedIds();
      if (savedIds.includes(jobId)) {
        unsaveJob(jobId);
      } else {
        saveJob(jobId);
      }
      renderPage(getCurrentRoute());
      return;
    }
  });

  // Handle status changes
  container.addEventListener('change', (e) => {
    if (e.target.classList.contains('kn-job-card__status-select')) {
      const jobId = parseInt(e.target.getAttribute('data-job-id'), 10);
      const newStatus = e.target.value;
      const oldStatus = getJobStatus(jobId);
      
      if (newStatus !== oldStatus) {
        setJobStatus(jobId, newStatus);
        showToast(`Status updated: ${newStatus}`);
        renderPage(getCurrentRoute());
      }
    }
  });
}

function initRouter() {
  renderPage(getCurrentRoute());
  window.addEventListener('hashchange', () => renderPage(getCurrentRoute()));

  document.querySelectorAll('.kn-nav__link').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.hash = link.getAttribute('data-route');
    });
  });

  const logo = document.querySelector('.kn-nav__logo');
  if (logo) {
    logo.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.hash = '/';
    });
  }

  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalClose = document.getElementById('modal-close');
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
  if (modalClose) modalClose.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

function initMobileMenu() {
  const toggle = document.getElementById('nav-toggle');
  const links = document.getElementById('nav-links');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    toggle.classList.toggle('kn-nav__toggle--open');
    links.classList.toggle('kn-nav__links--open');
  });
  links.querySelectorAll('.kn-nav__link').forEach((link) => {
    link.addEventListener('click', () => {
      toggle.classList.remove('kn-nav__toggle--open');
      links.classList.remove('kn-nav__links--open');
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initRouter();
    initMobileMenu();
    initJobCardDelegation();
  });
} else {
  initRouter();
  initMobileMenu();
  initJobCardDelegation();
}
