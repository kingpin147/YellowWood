import wixLocationFrontend from 'wix-location-frontend';
import { resolveTriageAction, commitTriageAction } from 'backend/triageCard.web';

const IDS = {
  actionTitleText: '#actionTitleText',
  actionSubtitleText: '#actionSubtitleText',

  loadingBox: '#loadingBox',
  loadingText: '#loadingText',

  errorBox: '#errorBox',
  errorText: '#errorText',
  errorPrimaryButton: '#errorPrimaryButton',

  cardBox: '#cardBox',
  companyNameText: '#companyNameText',
  companyDescriptionText: '#companyDescriptionText',
  scoreText: '#scoreText',
  confidenceText: '#confidenceText',
  rationaleText: '#rationaleText',
  factsText: '#factsText',
  contactSummaryText: '#contactSummaryText',
  materialsButton: '#materialsButton',
  confirmActionButton: '#confirmActionButton',
  cancelActionButton: '#cancelActionButton',

  resultBox: '#resultBox',
  resultTitleText: '#resultTitleText',
  resultMessageText: '#resultMessageText',
  resultPrimaryButton: '#resultPrimaryButton',
  resultSecondaryButton: '#resultSecondaryButton',
  supportText: '#supportText'
};

const ALLOWED_OUTCOMES = ['pass', 'monitor', 'table', 'internal', 'invite'];

const ACTION_COPY = {
  pass: {
    title: 'Pass on This Opportunity',
    subtitle: 'Review this pass action before committing it.',
    button: 'Confirm Pass'
  },
  monitor: {
    title: 'Monitor This Opportunity',
    subtitle: 'Review this monitor action before committing it.',
    button: 'Confirm Monitor'
  },
  table: {
    title: 'Table This Opportunity',
    subtitle: 'Save this opportunity for later review.',
    button: 'Confirm Table'
  },
  internal: {
    title: 'Send to Internal Review',
    subtitle: 'Place this opportunity into your internal review queue.',
    button: 'Confirm Internal Review'
  },
  invite: {
    title: 'Invite This Company',
    subtitle: 'Continue to the invitation workflow for this company.',
    button: 'Continue Invite'
  }
};

const state = {
  token: '',
  outcome: '',
  resolveData: null,
  commitInFlight: false
};

$w.onReady(async function () {
  wireButtons();
  hideAllStates();

  const { token, outcome } = parseQuery();

  if (!token || !outcome) {
    renderError(
      'We couldn’t process this request.',
      'The action link is missing required information. Please return to your Triage Card email and try again.'
    );
    return;
  }

  state.token = token;
  state.outcome = outcome;

  setHeader(
    ACTION_COPY[outcome].title,
    ACTION_COPY[outcome].subtitle
  );

  await loadTriageCard();
});

function parseQuery() {
  const query = wixLocationFrontend.query || {};
  const token = (query.token || '').toString().trim();

  let outcome = (query.outcome || query.recommendation || '').toString().toLowerCase().trim();
  if (!ALLOWED_OUTCOMES.includes(outcome)) {
    outcome = '';
  }

  return { token, outcome };
}

function wireButtons() {
  try {
    $w(IDS.confirmActionButton).onClick(async () => {
      await commitSelectedAction();
    });
  } catch (e) {
    console.error('Confirm button wiring failed:', e);
  }

  try {
    $w(IDS.cancelActionButton).onClick(() => {
      const dashboardUrl =
        state.resolveData?.links?.dashboardUrl ||
        'https://yellowwood.ai/dashboard';
      wixLocationFrontend.to(dashboardUrl);
    });
  } catch (e) {
    console.error('Cancel button wiring failed:', e);
  }

  try {
    $w(IDS.errorPrimaryButton).onClick(() => {
      wixLocationFrontend.to('https://yellowwood.ai/dashboard');
    });
  } catch (e) {
    console.error('Error button wiring failed:', e);
  }

  try {
    $w(IDS.materialsButton).onClick(() => {
      const url =
        state.resolveData?.sourceMaterial?.materialsUrl ||
        state.resolveData?.links?.materialsUrl ||
        '';
      if (url) {
        wixLocationFrontend.to(url);
      }
    });
  } catch (e) {
    console.error('Materials button wiring failed:', e);
  }

  try {
    $w(IDS.resultPrimaryButton).onClick(() => {
      const url =
        state.resolveData?.result?.primaryLinkUrl ||
        state.resolveData?.links?.dashboardUrl ||
        'https://yellowwood.ai/dashboard';
      if (url) {
        wixLocationFrontend.to(url);
      }
    });
  } catch (e) {
    console.error('Result primary button wiring failed:', e);
  }

  try {
    $w(IDS.resultSecondaryButton).onClick(() => {
      const url =
        state.resolveData?.result?.secondaryLinkUrl ||
        state.resolveData?.links?.dealActivityUrl ||
        'https://yellowwood.ai/dashboard';
      if (url) {
        wixLocationFrontend.to(url);
      }
    });
  } catch (e) {
    console.error('Result secondary button wiring failed:', e);
  }
}

async function loadTriageCard() {
  showLoading('Loading Triage Card…');

  try {
    const data = await resolveTriageAction({
      token: state.token,
      outcome: state.outcome,
      source: 'triage_card_email'
    });

    if (!data || data.ok !== true) {
      throw new Error(data?.message || 'Resolve returned no usable response.');
    }

    state.resolveData = data;
    renderResolvedState(data);
  } catch (error) {
    console.error('resolveTriageAction failed:', error);
    renderError(
      'We couldn’t load this Triage Card.',
      'Please return to your Dashboard or try the link again.'
    );
  }
}

function renderResolvedState(data) {
  hideAllStates();

  const title = data.ui?.title || ACTION_COPY[state.outcome].title;
  const subtitle = data.ui?.subtitle || ACTION_COPY[state.outcome].subtitle;
  setHeader(title, subtitle);

  const analysis = data.analysis || {};
  const companyContact = data.companyContact || {};
  const sourceMaterial = data.sourceMaterial || {};
  const links = data.links || {};
  const ui = data.ui || {};

  setText(IDS.companyNameText, analysis.companyName || 'Opportunity');
  setText(IDS.companyDescriptionText, analysis.shortDescription || 'No description available.');

  const scoreText =
    analysis.thesisMatchScore === null || analysis.thesisMatchScore === undefined
      ? 'Match score: not available'
      : `Match score: ${analysis.thesisMatchScore}`;

  setText(IDS.scoreText, scoreText);
  setText(
    IDS.confidenceText,
    analysis.confidence ? `Confidence: ${capitalize(analysis.confidence)}` : 'Confidence: not available'
  );

  setText(IDS.rationaleText, bulletify(analysis.scoreRationale));
  setText(IDS.factsText, bulletify(analysis.notableFacts));
  setText(IDS.contactSummaryText, buildContactSummary(companyContact));

  if (sourceMaterial.materialsUrl || links.materialsUrl) {
    showElement(IDS.materialsButton);
  } else {
    hideElement(IDS.materialsButton);
  }

  try {
    $w(IDS.confirmActionButton).label =
      ui.confirmButtonLabel ||
      ACTION_COPY[state.outcome].button;
  } catch (e) {
    // no-op
  }

  try {
    $w(IDS.cancelActionButton).label =
      ui.cancelButtonLabel || 'Back to Dashboard';
  } catch (e) {
    // no-op
  }

  showElement(IDS.cardBox);
}

async function commitSelectedAction() {
  if (state.commitInFlight) return;

  state.commitInFlight = true;
  setConfirmBusy(true);

  try {
    const data = await commitTriageAction({
      token: state.token,
      outcome: state.outcome,
      source: 'triage_card_email',
      actionNonce: state.resolveData?.actionNonce || null,
      humanProofToken: null
    });

    if (!data || data.ok !== true) {
      throw new Error(data?.message || 'Commit returned no usable response.');
    }

    state.resolveData = {
      ...state.resolveData,
      result: data.result || null,
      links: {
        ...(state.resolveData?.links || {}),
        ...(data.links || {})
      }
    };

    renderCommittedState(data);
  } catch (error) {
    console.error('commitTriageAction failed:', error);
    renderError(
      'We couldn’t complete that action.',
      'Please try again from your Dashboard.'
    );
  } finally {
    state.commitInFlight = false;
    setConfirmBusy(false);
  }
}

function renderCommittedState(data) {
  hideAllStates();

  const result = data.result || {};
  const links = data.links || {};

  setHeader(
    result.title || 'Action completed',
    result.subtitle || 'Your request has been processed.'
  );

  setText(
    IDS.resultTitleText,
    result.title || 'Action completed'
  );
  setText(
    IDS.resultMessageText,
    result.message || 'Your request has been processed successfully.'
  );

  try {
    $w(IDS.resultPrimaryButton).label =
      result.primaryLinkLabel || 'Go to Dashboard';
  } catch (e) {
    // no-op
  }

  try {
    $w(IDS.resultSecondaryButton).label =
      result.secondaryLinkLabel || 'View Deal Activity';
  } catch (e) {
    // no-op
  }

  if (result.primaryLinkUrl || links.dashboardUrl) {
    showElement(IDS.resultPrimaryButton);
  } else {
    hideElement(IDS.resultPrimaryButton);
  }

  if (result.secondaryLinkUrl || links.dealActivityUrl) {
    showElement(IDS.resultSecondaryButton);
  } else {
    hideElement(IDS.resultSecondaryButton);
  }

  if (result.supportNote) {
    setText(IDS.supportText, result.supportNote);
    showElement(IDS.supportText);
  } else {
    hideElement(IDS.supportText);
  }

  showElement(IDS.resultBox);
}

function renderError(title, body) {
  hideAllStates();
  setHeader(title, '');
  setText(IDS.errorText, body);
  showElement(IDS.errorBox);
}

function showLoading(message) {
  hideAllStates();
  setText(IDS.loadingText, message);
  showElement(IDS.loadingBox);
}

function hideAllStates() {
  [
    IDS.loadingBox,
    IDS.errorBox,
    IDS.cardBox,
    IDS.resultBox
  ].forEach(hideElement);
}

function setHeader(title, subtitle) {
  setText(IDS.actionTitleText, title || '');
  setText(IDS.actionSubtitleText, subtitle || '');
}

function setText(selector, value) {
  try {
    $w(selector).text = value || '';
  } catch (e) {
    console.error(`Failed to set text for ${selector}:`, e);
  }
}

function showElement(selector) {
  try {
    $w(selector).show();
  } catch (e) {
    console.error(`Failed to show ${selector}:`, e);
  }
}

function hideElement(selector) {
  try {
    $w(selector).hide();
  } catch (e) {
    console.error(`Failed to hide ${selector}:`, e);
  }
}

function setConfirmBusy(isBusy) {
  try {
    const button = $w(IDS.confirmActionButton);

    if (isBusy) {
      button.disable();
      button.label = 'Working…';
    } else {
      button.enable();
      button.label =
        state.resolveData?.ui?.confirmButtonLabel ||
        ACTION_COPY[state.outcome]?.button ||
        'Continue';
    }
  } catch (e) {
    console.error('Failed to update confirm button state:', e);
  }
}

function bulletify(value) {
  const arr = normalizeToArray(value);
  if (!arr.length) return '—';
  return arr.map((item) => `• ${item}`).join('\n');
}

function normalizeToArray(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(Boolean).map(String);
  return [String(value)];
}

function buildContactSummary(contact) {
  if (!contact || typeof contact !== 'object') return 'Contact: not available';

  const parts = [];

  const name =
    contact.companyContactFullName ||
    [contact.companyContactFirstName, contact.companyContactLastName]
      .filter(Boolean)
      .join(' ')
      .trim();

  if (name) parts.push(name);
  if (contact.companyContactTitle) parts.push(contact.companyContactTitle);
  if (contact.companyContactEmail) parts.push(contact.companyContactEmail);

  if (!parts.length) return 'Contact: not available';

  let prefix = 'Contact';
  if (contact.companyContactIsIntermediary === true) {
    prefix = 'Intermediary contact';
  }

  return `${prefix}: ${parts.join(' — ')}`;
}

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}