import { currentMember } from 'wix-members-frontend';
import wixWindowFrontend from 'wix-window-frontend';
import wixData from 'wix-data';

const FORMATTED_FIELDS = [
  { elementId: 'targetIRR',                              fieldId: 'targetIRR',                              type: 'percent'  },
  { elementId: 'ownershipTarget',                         fieldId: 'ownershipTarget',                         type: 'percent'  },
  { elementId: 'hardStopRuleOf40',                        fieldId: 'hardStopRuleOf40',                        type: 'percent'  },
  { elementId: 'hardStopMinEBITDA',                       fieldId: 'hardStopMinEBITDA',                       type: 'currency' },
  { elementId: 'minimumCheckSize',                       fieldId: 'minimumCheckSize',                       type: 'currency' },
  { elementId: 'hardStopMinRevenue',                     fieldId: 'hardStopMinRevenue',                     type: 'currency' },
  { elementId: 'hardStopMaxRevenue',                     fieldId: 'hardStopMaxRevenue',                     type: 'currency' },
  
  // Minority Subtypes
  { elementId: 'safeMaxValuationCap',                     fieldId: 'safeMaxValuationCap',                     type: 'currency' },
  { elementId: 'safeMinimumDiscountPercent',              fieldId: 'safeMinimumDiscountPercent',              type: 'percent'  },
  { elementId: 'primaryMaxValuation',                     fieldId: 'primaryMaxValuation',                     type: 'currency' },
  { elementId: 'structuredMinimumPreferredReturnPercent',  fieldId: 'structuredMinimumPreferredReturnPercent',  type: 'percent'  },
  { elementId: 'secondaryMinimumDiscountPercent',         fieldId: 'secondaryMinimumDiscountPercent',         type: 'percent'  },
  { elementId: 'secondaryMaximumSecondaryMixPercent',      fieldId: 'secondaryMaximumSecondaryMixPercent',      type: 'percent'  },

  // Control Subtypes
  { elementId: 'enterpriseValueText',                     fieldId: 'enterpriseValueText',                     type: 'currency' },
  { elementId: 'maxDebtEBITDA',                           fieldId: 'maxDebtEBITDA',                           type: 'currency' },
  { elementId: 'minimumCoverage',                         fieldId: 'minimumCoverage',                         type: 'percent'  },
  { elementId: 'recapMinimumSellerRolloverPercent',       fieldId: 'recapMinimumSellerRolloverPercent',       type: 'percent'  },
  { elementId: 'recapMaximumLiquidityMixPercent',         fieldId: 'recapMaximumLiquidityMixPercent',         type: 'percent'  },
  { elementId: 'targetMOIC',                             fieldId: 'targetMOIC',                             type: 'multiplier' }
];

const DEAL_TYPES = {
  MINORITY_SAFE: "Minority – SAFE / Convertible Note (early-stage)",
  MINORITY_PRIMARY: "Minority – Primary Equity (priced round / preferred equity)",
  MINORITY_STRUCTURED: "Minority – Structured Equity (downside protection / special terms)",
  MINORITY_SECONDARY: "Minority – Secondary Equity Purchase",
  CONTROL_BUYOUT: "Control – Majority / Buyout (unlevered or light leverage)",
  CONTROL_LBO: "Control – Leveraged Buyout (LBO)",
  CONTROL_RECAP: "Control – Recapitalization (partial liquidity / mixed primary+secondary)"
};

const MINORITY_TYPES = [
  DEAL_TYPES.MINORITY_SAFE,
  DEAL_TYPES.MINORITY_PRIMARY,
  DEAL_TYPES.MINORITY_STRUCTURED,
  DEAL_TYPES.MINORITY_SECONDARY
];

const CONTROL_TYPES = [
  DEAL_TYPES.CONTROL_BUYOUT,
  DEAL_TYPES.CONTROL_LBO,
  DEAL_TYPES.CONTROL_RECAP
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

  // Mandatory Gate Listeners
  const gateInputs = [
    'fundThesisNameText', 'preferredDealTypes', 'minimumMatchThresholdSlider'
  ];
  gateInputs.forEach(id => {
    const el = getElement(id);
    if (el && el.onChange) {
      el.onChange(() => validateForm());
    }
  });

  // Minority SAFE: Max Cap Required toggle
  const safeCapRequiredEl = getElement('safeCapRequired');
  if (safeCapRequiredEl && safeCapRequiredEl.onChange) {
    safeCapRequiredEl.onChange(() => {
      const isVisible = (safeCapRequiredEl.value === true || safeCapRequiredEl.value === 'Yes');
      toggleSubContainer('safeMaxValuationCapContainer', isVisible);
    });
  }

  // Filter available options for MVP
  const pdt = getElement('preferredDealTypes');
  if (pdt && pdt.options) {
    const allowed = Object.values(DEAL_TYPES);
    pdt.options = pdt.options.filter(opt => allowed.includes(opt.value));
  }

  validateForm();
}

function updateContainerVisibility() {
  const preferredDealTypesEl = getElement('preferredDealTypes');
  if (!preferredDealTypesEl) return;

  const selectedTypes = preferredDealTypesEl.value || [];
  const anyTypeSelected = selectedTypes.length > 0;
  
  // Exact Match Logic
  const hasMinority = selectedTypes.some(t => MINORITY_TYPES.includes(t));
  const hasControl = selectedTypes.some(t => CONTROL_TYPES.includes(t));

  // 1. Shared Lower Rows (Collapse until at least one deal type selected)
  const sharedStacks = [
    'rowCompanyUniverseStack', 'rowSharedEconomicsStack', 'sectorsTags', 
    'targetMarkets', 'rowReturnsStack'
  ];
  sharedStacks.forEach(id => {
    const el = getElement(id);
    if (el) {
      if (anyTypeSelected) el.expand();
      else el.collapse();
    }
  });

  // 2. Main Family Containers
  const minorityContainer = getElement('minorityContainer');
  const controlContainer = getElement('controlContainer');

  if (minorityContainer) {
    if (hasMinority) minorityContainer.expand();
    else minorityContainer.collapse();
  }

  if (controlContainer) {
    if (hasControl) controlContainer.expand();
    else controlContainer.collapse();
  }

  // 3. Special: minEbitdaContainer (Expand only for Control)
  const minEbitdaContainer = getElement('minEbitdaContainer');
  if (minEbitdaContainer) {
    if (hasControl) minEbitdaContainer.expand();
    else minEbitdaContainer.collapse();
  }

  // 4. Minority Sub-Containers
  toggleSubContainer('minoritySafeNoteContainer', selectedTypes.includes(DEAL_TYPES.MINORITY_SAFE));
  toggleSubContainer('minorityPrimaryContainer', selectedTypes.includes(DEAL_TYPES.MINORITY_PRIMARY));
  toggleSubContainer('minorityStructuredContainer', selectedTypes.includes(DEAL_TYPES.MINORITY_STRUCTURED));
  toggleSubContainer('minoritySecondaryContainer', selectedTypes.includes(DEAL_TYPES.MINORITY_SECONDARY));

  // Internal SAFE cap toggle persistent check
  const safeCapRequiredEl = getElement('safeCapRequired');
  if (safeCapRequiredEl && selectedTypes.includes(DEAL_TYPES.MINORITY_SAFE)) {
    const isVisible = (safeCapRequiredEl.value === true || safeCapRequiredEl.value === 'Yes');
    toggleSubContainer('safeMaxValuationCapContainer', isVisible);
  }

  // 5. Control Sub-Containers
  const hasLeverage = selectedTypes.includes(DEAL_TYPES.CONTROL_LBO) || selectedTypes.includes(DEAL_TYPES.CONTROL_RECAP);
  toggleSubContainer('controlLeverageContainer', hasLeverage);
  toggleSubContainer('controlRecapContainer', selectedTypes.includes(DEAL_TYPES.CONTROL_RECAP));
}

function validateForm() {
  const saveBtn = getElement('saveSetup');
  if (!saveBtn) return;

  const requiredGate = ['fundThesisNameText', 'preferredDealTypes'];
  const requiredUniversal = [
    'hardStopCompanyLocation', 'sectorsTags', 'hardStopMinRevenue', 
    'hardStopMaxRevenue', 'minimumCheckSize'
  ];

  let isValid = true;

  // 1. Check Primary Gate (Mandatory for everyone)
  requiredGate.forEach(id => {
    const el = getElement(id);
    if (!el || !el.value || (Array.isArray(el.value) && el.value.length === 0)) {
      isValid = false;
    }
  });

  // 2. Check Universal Fields (Only if a deal type is selected and rows are visible)
  const pdt = getElement('preferredDealTypes');
  const selectedTypes = pdt ? (pdt.value || []) : [];
  
  if (selectedTypes.length > 0) {
    requiredUniversal.forEach(id => {
      const el = getElement(id);
      if (!el || !el.value || (Array.isArray(el.value) && el.value.length === 0)) {
        isValid = false;
      }
    });
  }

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

        let raw;
        if (config.type === 'currency') raw = parseCurrency(el.value);
        else if (config.type === 'percent') raw = parsePercent(el.value);
        else if (config.type === 'multiplier') raw = parseMultiplier(el.value);
        
        el.value = raw === null ? '' : String(raw);
      });
    }

    if (el.onChange) {
      el.onChange(function () {
        if (!el.value) return;

        let parsed;
        if (config.type === 'currency') parsed = parseCurrency(el.value);
        else if (config.type === 'percent') parsed = parsePercent(el.value);
        else if (config.type === 'multiplier') parsed = parseMultiplier(el.value);

        if (parsed === null) {
          return;
        }

        if (config.type === 'currency') el.value = formatCurrency(parsed);
        else if (config.type === 'percent') el.value = formatPercent(parsed);
        else if (config.type === 'multiplier') el.value = formatMultiplier(parsed);

        if (el.resetValidityIndication) {
          el.resetValidityIndication();
        }
      });
    }

    if (el.onCustomValidation) {
      el.onCustomValidation(function (value, reject) {
        if (!value) return;

        let parsed;
        if (config.type === 'currency') parsed = parseCurrency(value);
        else if (config.type === 'percent') parsed = parsePercent(value);
        else if (config.type === 'multiplier') parsed = parseMultiplier(value);

        if (parsed === null) {
          reject(
            config.type === 'currency'
              ? 'Enter a valid amount, for example $2,500,000 or 2.5m.'
              : (config.type === 'percent' ? 'Enter a valid percentage, for example 18 or 18.5%.' : 'Enter a valid number.')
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

    if (config.type === 'currency') el.value = formatCurrency(raw);
    else if (config.type === 'percent') el.value = formatPercent(raw);
    else if (config.type === 'multiplier') el.value = formatMultiplier(raw);
  });
}

function formatAllForDisplay() {
  FORMATTED_FIELDS.forEach(function (config) {
    const el = getElement(config.elementId);
    if (!el || !el.value) return;

    let parsed;
    if (config.type === 'currency') parsed = parseCurrency(el.value);
    else if (config.type === 'percent') parsed = parsePercent(el.value);
    else if (config.type === 'multiplier') parsed = parseMultiplier(el.value);

    if (parsed === null) return;

    if (config.type === 'currency') el.value = formatCurrency(parsed);
    else if (config.type === 'percent') el.value = formatPercent(parsed);
    else if (config.type === 'multiplier') el.value = formatMultiplier(parsed);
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

function parseMultiplier(value) {
  if (value === null || value === undefined) return null;
  let str = String(value).trim().toLowerCase().replace(/x/g, '').replace(/,/g, '').replace(/\s+/g, '');
  if (!str || str === '.' || str === '-') return null;
  const num = Number(str);
  return isFinite(num) ? num : null;
}

function formatMultiplier(value) {
  const num = typeof value === 'number' ? value : parseMultiplier(value);
  if (num === null) return '';
  return stripTrailingZeros(num) + 'x';
}

function stripTrailingZeros(num) {
  return String(parseFloat(Number(num).toFixed(2)));
}