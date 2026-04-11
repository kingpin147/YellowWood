import { currentMember } from 'wix-members-frontend';
import wixWindowFrontend from 'wix-window-frontend';
import wixData from 'wix-data';

const FORMATTED_FIELDS = [
  { elementId: 'targetIRR',                              fieldId: 'targetIRR',                              type: 'percent'  },
  { elementId: 'ownershipTarget',                         fieldId: 'ownershipTarget',                         type: 'percent'  },
  { elementId: 'hardStopMinEBITDA',                       fieldId: 'hardStopMinEBITDA',                       type: 'currency' },
  { elementId: 'minimumCheckSize',                       fieldId: 'minCheckSize',                           type: 'currency' },
  { elementId: 'hardStopMinRevenue',                     fieldId: 'hardStopMinRevenue',                     type: 'currency' },
  { elementId: 'hardStopMaxRevenue',                     fieldId: 'hardStopMaxRevenue',                     type: 'currency' },
  
  // Phase 3: Minority Subtypes (Note: IDs below are mapped to canonical spec names, update if user provides exact ones)
  { elementId: 'safeMaxValuationCap',                     fieldId: 'safeMaxValuationCap',                     type: 'currency' },
  { elementId: 'safeMinimumDiscountPercent',              fieldId: 'safeMinimumDiscountPercent',              type: 'percent'  },
  { elementId: 'primaryMaxValuation',                     fieldId: 'primaryMaxValuation',                     type: 'currency' },
  { elementId: 'structuredMinimumPreferredReturnPercent',  fieldId: 'structuredMinimumPreferredReturnPercent',  type: 'percent'  },
  { elementId: 'secondaryMinimumDiscountPercent',         fieldId: 'secondaryMinimumDiscountPercent',         type: 'percent'  },
  { elementId: 'secondaryMaximumSecondaryMixPercent',      fieldId: 'secondaryMaximumSecondaryMixPercent',      type: 'percent'  },

  // Phase 3: Control Subtypes
  { elementId: 'enterpriseValueText',                     fieldId: 'enterpriseValue',                        type: 'currency' },
  { elementId: 'recapMinimumSellerRolloverPercent',       fieldId: 'recapMinimumSellerRolloverPercent',       type: 'percent'  },
  { elementId: 'recapMaximumLiquidityMixPercent',         fieldId: 'recapMaximumLiquidityMixPercent',         type: 'percent'  }
];

$w.onReady(function () {
  if (wixWindowFrontend.rendering.env !== 'browser') {
    return;
  }

  const ds = $w('#triageSetupDs');

  attachFormattingHandlers();
  setupHeaderLogic();

  ds.onBeforeSave(function () {
    return currentMember.getMember()
      .then(function (member) {
        if (!member || !member._id) {
          throw new Error('No logged-in member found.');
        }

        ds.setFieldValue('wix_member_id', member._id);
        ds.setFieldValue('title', 'Triage Setup - ' + member._id);

        FORMATTED_FIELDS.forEach(function (config) {
          const el = getElement(config.elementId);
          if (!el) return;

          const raw = config.type === 'currency'
            ? parseCurrency(el.value)
            : parsePercent(el.value);

          ds.setFieldValue(config.fieldId, raw);
        });

        return true;
      });
  });

  ds.onAfterSave(function () {
    formatAllForDisplay();
  });

  currentMember.getMember()
    .then(function (member) {
      let memberId = member && member._id ? member._id : null;

      // BYPASS FOR PREVIEW MODE
      if (!memberId && wixWindowFrontend.viewMode === 'Preview') {
        console.warn('[DEV] No member found in Preview. Using TEST_USER_ID to unlock fields.');
        memberId = 'TEST_USER_ID';
      }

      if (!memberId) {
        console.warn('Triage: No logged-in member. Fields will remain disabled.');
        return null;
      }

      return ds.setFilter(
        wixData.filter().eq('wix_member_id', memberId)
      )
        .then(function () {
          return wixData.query('triageProfiles')
            .eq('wix_member_id', memberId)
            .limit(1)
            .find();
        })
        .then(function (result) {
          if (result.items.length > 0) {
            return result.items[0];
          }

          return wixData.insert('triageProfiles', {
            title: 'Triage Setup - ' + memberId,
            wix_member_id: memberId
          });
        })
        .then(function (item) {
          return ds.refresh().then(function () {
            populateFormattedFields(item);
            updateContainerVisibility();
          });
        });
    })
    .catch(function (err) {
      console.error('Triage init error:', err);
    });
});

function setupHeaderLogic() {
  const preferredDealTypesEl = getElement('preferredDealTypes');
  if (preferredDealTypesEl && preferredDealTypesEl.onChange) {
    preferredDealTypesEl.onChange(() => {
      updateContainerVisibility();
      validateForm();
    });
  }

  // Minority SAFE: Max Cap Required toggle
  const safeCapRequiredEl = getElement('safeCapRequired');
  if (safeCapRequiredEl && safeCapRequiredEl.onChange) {
    safeCapRequiredEl.onChange(() => {
      const isVisible = safeCapRequiredEl.value === true || safeCapRequiredEl.value === 'Yes';
      toggleSubContainer('safeMaxValuationCapContainer', isVisible);
    });
  }

  // Attach validation logic to all relevant inputs
  const allInputs = [
    'fundThesisNameText', 'preferredDealTypes', 'minimumMatchThresholdSlider',
    'hardStopCompanyLocation', 'sectorsTags', 'hardStopMinRevenue', 'hardStopMaxRevenue', 'minimumCheckSize',
    'ownershipTarget', 'targetHoldTimes', 'targetMOIC', 'targetIRR'
  ];

  allInputs.forEach(id => {
    const el = getElement(id);
    if (el && el.onChange) {
      el.onChange(() => validateForm());
    }
  });

  validateForm();
}

function updateContainerVisibility() {
  const preferredDealTypesEl = getElement('preferredDealTypes');
  if (!preferredDealTypesEl) return;

  const selectedTypes = preferredDealTypesEl.value || [];
  
  // Refined keyword checks based on collected values
  const hasMinority = selectedTypes.some(t => String(t).includes('Minority'));
  const hasControl = selectedTypes.some(t => String(t).includes('Control'));

  // Main Family Containers
  const minorityContainer = getElement('minorityContainer');
  const controlContainer = getElement('controlContainer');
  const realEstateContainer = getElement('realEstateContainer');
  const creditContainer = getElement('creditContainer');

  if (minorityContainer) {
    if (hasMinority) minorityContainer.expand();
    else minorityContainer.collapse();
  }

  if (controlContainer) {
    if (hasControl) controlContainer.expand();
    else controlContainer.collapse();
  }

  if (realEstateContainer) {
    if (selectedTypes.some(t => String(t).includes('Real Estate'))) realEstateContainer.expand();
    else realEstateContainer.collapse();
  }

  if (creditContainer) {
    if (selectedTypes.some(t => String(t).includes('Credit'))) creditContainer.expand();
    else creditContainer.collapse();
  }

  // Universal Container Conditional Fields
  const stagesEl = getElement('stages');
  const hardStopMinEBITDAEl = getElement('hardStopMinEBITDA');

  if (stagesEl) {
    if (hasMinority || hasControl) stagesEl.expand();
    else stagesEl.collapse();
  }

  if (hardStopMinEBITDAEl) {
    if (hasControl) hardStopMinEBITDAEl.expand();
    else hardStopMinEBITDAEl.collapse();
  }

  // Minority Sub-Container Logic - Exact value matches
  toggleSubContainer('minoritySafeNoteContainer', selectedTypes.some(t => String(t).includes('SAFE')));
  toggleSubContainer('minorityPrimaryContainer', selectedTypes.some(t => String(t).includes('Primary')));
  toggleSubContainer('minorityStructuredContainer', selectedTypes.some(t => String(t).includes('Structured')));
  toggleSubContainer('minoritySecondaryContainer', selectedTypes.some(t => String(t).includes('Secondary')));

  // Real Estate Sub-Container Logic
  toggleSubContainer('reEquityContainer', selectedTypes.some(t => String(t).includes('Equity / JV')));
  toggleSubContainer('rePreferredContainer', selectedTypes.some(t => String(t).includes('Preferred Equity')));
  toggleSubContainer('reDebtContainer', selectedTypes.some(t => String(t).includes('Senior Debt')));

  // Logic for internal Minority SAFE toggle
  const safeCapRequiredEl = getElement('safeCapRequired');
  if (safeCapRequiredEl) {
    const isSafeSelected = selectedTypes.some(t => String(t).includes('SAFE'));
    toggleSubContainer('safeMaxValuationCapContainer', isSafeSelected && (safeCapRequiredEl.value === true || safeCapRequiredEl.value === 'Yes'));
  }

  // Control Sub-Container Logic
  const hasLeverage = selectedTypes.some(t => String(t).includes('LBO') || String(t).includes('Recapitalization'));
  toggleSubContainer('controlLeverageContainer', hasLeverage);
  toggleSubContainer('controlRecapContainer', selectedTypes.some(t => String(t).includes('Recapitalization')));
}

function validateForm() {
  const saveBtn = getElement('triageSaveButton');
  if (!saveBtn) return;

  const requiredHeader = ['fundThesisNameText', 'preferredDealTypes'];
  const requiredUniversal = [
    'hardStopCompanyLocation', 'sectorsTags', 'hardStopMinRevenue', 
    'hardStopMaxRevenue', 'minimumCheckSize'
  ];

  let isValid = true;

  // Check Header
  requiredHeader.forEach(id => {
    const el = getElement(id);
    if (!el || !el.value || (Array.isArray(el.value) && el.value.length === 0)) {
      isValid = false;
    }
  });

  // Check Universal
  requiredUniversal.forEach(id => {
    const el = getElement(id);
    if (!el || !el.value || (Array.isArray(el.value) && el.value.length === 0)) {
      isValid = false;
    }
  });

  if (isValid) saveBtn.enable();
  else saveBtn.disable();
}

function toggleSubContainer(elementId, shouldShow) {
  const el = getElement(elementId);
  if (!el) return;
  if (shouldShow) el.expand();
  else el.collapse();
}

function attachFormattingHandlers() {
  FORMATTED_FIELDS.forEach(function (config) {
    const el = getElement(config.elementId);
    if (!el) return;

    if (el.onFocus) {
      el.onFocus(function () {
        if (!el.value) return;

        const raw = config.type === 'currency'
          ? parseCurrency(el.value)
          : parsePercent(el.value);

        el.value = raw === null ? '' : String(raw);
      });
    }

    if (el.onChange) {
      el.onChange(function () {
        if (!el.value) return;

        const parsed = config.type === 'currency'
          ? parseCurrency(el.value)
          : parsePercent(el.value);

        if (parsed === null) {
          return;
        }

        el.value = config.type === 'currency'
          ? formatCurrency(parsed)
          : formatPercent(parsed);

        if (el.resetValidityIndication) {
          el.resetValidityIndication();
        }
      });
    }

    if (el.onCustomValidation) {
      el.onCustomValidation(function (value, reject) {
        if (!value) return;

        const parsed = config.type === 'currency'
          ? parseCurrency(value)
          : parsePercent(value);

        if (parsed === null) {
          reject(
            config.type === 'currency'
              ? 'Enter a valid amount, for example $2,500,000 or 2.5m.'
              : 'Enter a valid percentage, for example 18 or 18.5%.'
          );
        }
      });
    }
  });
}

function populateFormattedFields(item) {
  if (!item) return;

  FORMATTED_FIELDS.forEach(function (config) {
    const el = getElement(config.elementId);
    if (!el) return;

    const raw = item[config.fieldId];
    if (raw === null || raw === undefined || raw === '') {
      el.value = '';
      return;
    }

    el.value = config.type === 'currency'
      ? formatCurrency(raw)
      : formatPercent(raw);
  });
}

function formatAllForDisplay() {
  FORMATTED_FIELDS.forEach(function (config) {
    const el = getElement(config.elementId);
    if (!el || !el.value) return;

    const parsed = config.type === 'currency'
      ? parseCurrency(el.value)
      : parsePercent(el.value);

    if (parsed === null) return;

    el.value = config.type === 'currency'
      ? formatCurrency(parsed)
      : formatPercent(parsed);
  });
}

function getElement(elementId) {
  try {
    return $w('#' + elementId);
  } catch (e) {
    return null;
  }
}

function parseCurrency(value) {
  if (value === null || value === undefined) return null;

  let str = String(value).trim().toLowerCase();
  if (!str) return null;

  str = str.replace(/\$/g, '').replace(/,/g, '').replace(/\s+/g, '');

  let multiplier = 1;
  if (/[kmb]$/.test(str)) {
    const suffix = str.slice(-1);
    str = str.slice(0, -1);

    if (suffix === 'k') multiplier = 1e3;
    if (suffix === 'm') multiplier = 1e6;
    if (suffix === 'b') multiplier = 1e9;
  }

  if (!str || str === '.' || str === '-') return null;

  const num = Number(str);
  if (!Number.isFinite(num)) return null;

  return Math.round(num * multiplier);
}

function formatCurrency(value) {
  const num = typeof value === 'number' ? value : parseCurrency(value);
  if (num === null) return '';
  return '$' + num.toLocaleString('en-US');
}

function parsePercent(value) {
  if (value === null || value === undefined) return null;

  let str = String(value).trim()
    .replace(/%/g, '')
    .replace(/,/g, '')
    .replace(/\s+/g, '');

  if (!str || str === '.' || str === '-') return null;

  const num = Number(str);
  if (!Number.isFinite(num)) return null;

  return num;
}

function formatPercent(value) {
  const num = typeof value === 'number' ? value : parsePercent(value);
  if (num === null) return '';
  return stripTrailingZeros(num) + '%';
}

function stripTrailingZeros(num) {
  return String(parseFloat(Number(num).toFixed(2)));
}