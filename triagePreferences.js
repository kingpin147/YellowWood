import { currentMember } from 'wix-members-frontend';
import wixWindowFrontend from 'wix-window-frontend';
import wixData from 'wix-data';

/**
 * Registry of fields that require numeric/currency/percent formatting.
 * IDs updated to match 'new preferences' Excel spec.
 */
let FORMATTED_FIELDS = [];

/**
 * Deal type mappings. 
 * `value` MUST match the stored database string.
 * `label` is the user-friendly shortened version.
 */
const DEAL_TYPES = {
  MINORITY_SAFE: {
    value: "Minority – SAFE / Convertible Note (early-stage)",
    label: "Minority – SAFE/Note"
  },
  MINORITY_PRIMARY: {
    value: "Minority – Primary Equity (priced round / preferred equity)",
    label: "Minority – Primary/Priced Equity"
  },
  MINORITY_STRUCTURED: {
    value: "Minority – Structured Equity (downside protection / special terms)",
    label: "Minority – Structured Equity"
  },
  MINORITY_SECONDARY: {
    value: "Minority – Secondary Equity Purchase",
    label: "Minority – Secondaries"
  },
  CONTROL_BUYOUT: {
    value: "Control – Majority / Buyout (unlevered or light leverage)",
    label: "Control – Buyouts"
  },
  CONTROL_LBO: {
    value: "Control – Leveraged Buyout (LBO)",
    label: "Control – LBOs"
  },
  CONTROL_RECAP: {
    value: "Control – Recapitalization (partial liquidity / mixed primary+secondary)",
    label: "Control – Recaps"
  }
};

const MINORITY_VALUES = [
  DEAL_TYPES.MINORITY_SAFE.value,
  DEAL_TYPES.MINORITY_PRIMARY.value,
  DEAL_TYPES.MINORITY_STRUCTURED.value,
  DEAL_TYPES.MINORITY_SECONDARY.value
];

const CONTROL_VALUES = [
  DEAL_TYPES.CONTROL_BUYOUT.value,
  DEAL_TYPES.CONTROL_LBO.value,
  DEAL_TYPES.CONTROL_RECAP.value
];

$w.onReady(function () {
  if (wixWindowFrontend.rendering.env !== 'browser') return;

  FORMATTED_FIELDS = [
    { element: $w('#targetIRR'),                              fieldId: 'targetIRR',                              type: 'percent'  },
    { element: $w('#ownershipTarget'),                         fieldId: 'ownershipTarget',                         type: 'percent'  },
    { element: $w('#ruleOf40'),                                fieldId: 'ruleOf40',                                type: 'percent'  },
    { element: $w('#hardStopMinEBITDA'),                       fieldId: 'hardStopMinEBITDA',                       type: 'currency' },
    { element: $w('#minimumCheckSize'),                       fieldId: 'minimumCheckSize',                       type: 'currency' },
    { element: $w('#hardStopMinRevenue'),                     fieldId: 'hardStopMinRevenue',                     type: 'currency' },
    { element: $w('#hardStopMaxRevenue'),                     fieldId: 'hardStopMaxRevenue',                     type: 'currency' },
    
    // Minority Subtypes
    { element: $w('#safeMaxValuationCap'),                     fieldId: 'safeMaxValuationCap',                     type: 'currency' },
    { element: $w('#safeMinimumDiscountPercent'),              fieldId: 'safeMinimumDiscountPercent',              type: 'percent'  },
    { element: $w('#primaryMaxValuation'),                     fieldId: 'primaryMaxValuation',                     type: 'currency' },
    { element: $w('#structuredMinimumPreferredReturnPercent'),  fieldId: 'structuredMinimumPreferredReturnPercent',  type: 'percent'  },
    { element: $w('#secondaryMinimumDiscountPercent'),         fieldId: 'secondaryMinimumDiscountPercent',         type: 'percent'  },
    { element: $w('#secondaryMaximumSecondaryMixPercent'),      fieldId: 'secondaryMaximumSecondaryMixPercent',      type: 'percent'  },

    // Control Subtypes / EV Split
    { element: $w('#enterpriseValueMin'),                                  fieldId: 'enterpriseValueMin',                                  type: 'currency' },
    { element: $w('#enterpriseValueMax'),                                  fieldId: 'enterpriseValueMax',                                  type: 'currency' },
    { element: $w('#maxDebtEBITDA'),                           fieldId: 'maxDebtEBITDA',                           type: 'currency' },
    { element: $w('#minimumCoverage'),                         fieldId: 'minimumCoverage',                         type: 'percent'  },
    { element: $w('#recapMinimumSellerRolloverPercent'),       fieldId: 'recapMinimumSellerRolloverPercent',       type: 'percent'  },
    { element: $w('#recapMaximumLiquidityMixPercent'),         fieldId: 'recapMaximumLiquidityMixPercent',         type: 'percent'  },
    { element: $w('#targetMOIC'),                             fieldId: 'targetMOIC',                             type: 'multiplier' }
  ];

  const ds = $w('#triageSetupDs');

  attachFormattingHandlers();
  setupHeaderLogic();

  ds.onBeforeSave(function () {
    const item = ds.getCurrentItem();
    if (!item) {
      console.warn('Triage: No current item in dataset. Proceeding with save anyway.');
    }

    return currentMember.getMember()
      .then(function (member) {
        if (!member || !member._id) throw new Error('No logged-in member found.');

        ds.setFieldValue('wix_member_id', member._id);
        ds.setFieldValue('title', 'Triage Setup - ' + member._id);

        FORMATTED_FIELDS.forEach(function (config) {
          const el = config.element;
          if (!el || !el.id) return;

          const raw = config.type === 'currency'
            ? parseCurrency(el.value)
            : (config.type === 'multiplier' ? parseMultiplier(el.value) : parsePercent(el.value));

          ds.setFieldValue(config.fieldId, raw);
        });

        return true;
      });
  });

  ds.onAfterSave(() => formatAllForDisplay());

  // Initialize Data
  currentMember.getMember()
    .then(async (member) => {
      let memberId = member?._id;

      if (!memberId && wixWindowFrontend.viewMode === 'Preview') {
        console.warn('[DEV] Preview mode: using TEST_USER_ID.');
        memberId = 'TEST_USER_ID';
      }

      if (!memberId) return;

      try {
        await ds.setFilter(wixData.filter().eq('wix_member_id', memberId));
        const result = await wixData.query('triageProfiles').eq('wix_member_id', memberId).limit(1).find();
        
        let item = result.items[0];
        if (!item) {
          item = await wixData.insert('triageProfiles', {
            title: 'Triage Setup - ' + memberId,
            wix_member_id: memberId
          });
        }

        await ds.refresh();
        populateFormattedFields(item);
        updateContainerVisibility();
      } catch (err) {
        console.error('Triage Data Init Error:', err);
      }
    })
    .catch(err => console.error('Triage member error:', err));
});

function setupHeaderLogic() {
  const pdt = $w('#preferredDealTypes');
  if (pdt && pdt.options) {
    // 1. Shorten labels while preserving stored values
    const allowedValues = Object.values(DEAL_TYPES).map(t => t.value);
    pdt.options = pdt.options
      .filter(opt => allowedValues.includes(opt.value))
      .map(opt => {
        const match = Object.values(DEAL_TYPES).find(t => t.value === opt.value);
        return { label: match ? match.label : opt.label, value: opt.value };
      });

    pdt.onChange(() => {
      updateContainerVisibility();
      validateForm();
    });
  }

  // Mandatory Gate Listeners
  [ $w('#fundThesisNameText'), $w('#preferredDealTypes'), $w('#minimumMatchThresholdSlider') ].forEach(el => {
    if (el && el.onChange) el.onChange(() => validateForm());
  });

  // Minority SAFE: Max Cap Toggle
  const safeCapRequiredEl = $w('#safeCapRequired');
  if (safeCapRequiredEl && safeCapRequiredEl.onChange) {
    safeCapRequiredEl.onChange(() => {
      const isVisible = (safeCapRequiredEl.value === 'true' || safeCapRequiredEl.value === 'Yes');
      toggleSubContainer($w('#safeMaxValuationCapContainer'), isVisible);
    });
  }

  validateForm();
}

/**
 * Core Visibility Logic (MVP Revised)
 * Uses exact checks for DEAL_TYPES values.
 */
function updateContainerVisibility() {
  const pdt = $w('#preferredDealTypes');
  if (!pdt) return;

  const selected = pdt.value || [];
  const anySelected = selected.length > 0;
  
  const hasMinority = selected.some(v => MINORITY_VALUES.includes(v));
  const hasControl = selected.some(v => CONTROL_VALUES.includes(v));

  // 1. Shared Lower Rows (Expand if any deal type selected)
  [
    $w('#rowCompanyUniverseContainer'), $w('#rowSharedEconomicsContainer'), $w('#sectorsTags'), 
    $w('#targetMarkets'), $w('#rowReturnsContainer')
  ].forEach(el => {
    if (el && typeof el.expand === 'function') {
      anySelected ? el.expand() : el.collapse();
    }
  });

  // 2. Family Blocks
  const minC = $w('#minorityContainer');
  const conC = $w('#controlContainer');

  if (minC && typeof minC.expand === 'function') hasMinority ? minC.expand() : minC.collapse();
  if (conC && typeof conC.expand === 'function') hasControl ? conC.expand() : conC.collapse();

  // 3. Independent Min EBITDA (Control only)
  const ebitdaC = $w('#minEbitdaContainer');
  if (ebitdaC && typeof ebitdaC.expand === 'function') hasControl ? ebitdaC.expand() : ebitdaC.collapse();

  // 4. Minority Subtypes
  toggleSubContainer($w('#minoritySafeNoteContainer'), selected.includes(DEAL_TYPES.MINORITY_SAFE.value));
  toggleSubContainer($w('#minorityPrimaryContainer'), selected.includes(DEAL_TYPES.MINORITY_PRIMARY.value));
  toggleSubContainer($w('#minorityStructuredContainer'), selected.includes(DEAL_TYPES.MINORITY_STRUCTURED.value));
  toggleSubContainer($w('#minoritySecondaryContainer'), selected.includes(DEAL_TYPES.MINORITY_SECONDARY.value));

  // Persistence for SAFE cap
  const safeCapRequiredEl = $w('#safeCapRequired');
  if (safeCapRequiredEl && selected.includes(DEAL_TYPES.MINORITY_SAFE.value)) {
    const isVisible = (safeCapRequiredEl.value === 'true' || safeCapRequiredEl.value === 'Yes');
    toggleSubContainer($w('#safeMaxValuationCapContainer'), isVisible);
  }

  // 5. Control Subtypes
  const hasLeverage = selected.includes(DEAL_TYPES.CONTROL_LBO.value) || selected.includes(DEAL_TYPES.CONTROL_RECAP.value);
  toggleSubContainer($w('#controlLeverageContainer'), hasLeverage);
  toggleSubContainer($w('#controlRecapContainer'), selected.includes(DEAL_TYPES.CONTROL_RECAP.value));
}

function validateForm() {
  const saveBtn = $w('#saveSetup');
  if (!saveBtn || typeof saveBtn.enable !== 'function') return;

  const requiredGate = [ $w('#fundThesisNameText'), $w('#preferredDealTypes') ];
  const requiredUniversal = [
    $w('#hardStopCompanyLocation'), $w('#sectorsTags'), $w('#hardStopMinRevenue'), 
    $w('#hardStopMaxRevenue'), $w('#minimumCheckSize')
  ];

  let isValid = true;

  // Check Mandatory Gate
  requiredGate.forEach(el => {
    if (!el || !el.value || (Array.isArray(el.value) && el.value.length === 0)) isValid = false;
  });

  // Check Universal (only if something is selected)
  const pdt = $w('#preferredDealTypes');
  if (pdt && pdt.value && pdt.value.length > 0) {
    requiredUniversal.forEach(el => {
      if (!el || !el.value || (Array.isArray(el.value) && el.value.length === 0)) isValid = false;
    });
  }

  isValid ? saveBtn.enable() : saveBtn.disable();
}

/** HELPER UTILITIES **/

function toggleSubContainer(el, show) {
  if (el && typeof el.expand === 'function') {
    show ? el.expand() : el.collapse();
  }
}



function attachFormattingHandlers() {
  FORMATTED_FIELDS.forEach(config => {
    const el = config.element;
    if (!el || !el.id) return;

    if (el.onFocus) {
      el.onFocus(() => {
        if (!el.value) return;
        let raw;
        if (config.type === 'currency') raw = parseCurrency(el.value);
        else if (config.type === 'percent') raw = parsePercent(el.value);
        else raw = parseMultiplier(el.value);
        el.value = raw === null ? '' : String(raw);
      });
    }

    if (el.onChange) {
      el.onChange(() => {
        if (!el.value) return;
        let p;
        if (config.type === 'currency') p = parseCurrency(el.value);
        else if (config.type === 'percent') p = parsePercent(el.value);
        else p = parseMultiplier(el.value);

        if (p !== null) {
          if (config.type === 'currency') el.value = formatCurrency(p);
          else if (config.type === 'percent') el.value = formatPercent(p);
          else el.value = formatMultiplier(p);
        }
        if (el.resetValidityIndication) el.resetValidityIndication();
      });
    }

    if (el.onCustomValidation) {
      el.onCustomValidation((v, reject) => {
        if (!v) return;
        let p;
        if (config.type === 'currency') p = parseCurrency(v);
        else if (config.type === 'percent') p = parsePercent(v);
        else p = parseMultiplier(v);

        if (p === null) {
          reject(config.type === 'currency' ? 'Invalid amount.' : 'Invalid format.');
        }
      });
    }
  });
}

function populateFormattedFields(item) {
  if (!item) return;
  FORMATTED_FIELDS.forEach(config => {
    const el = config.element;
    if (!el || !el.id) return;
    const raw = item[config.fieldId];
    if (raw === null || raw === undefined || raw === '') {
      el.value = '';
    } else {
      if (config.type === 'currency') el.value = formatCurrency(raw);
      else if (config.type === 'percent') el.value = formatPercent(raw);
      else el.value = formatMultiplier(raw);
    }
  });
}

function formatAllForDisplay() {
  FORMATTED_FIELDS.forEach(config => {
    const el = config.element;
    if (!el || !el.id || !el.value) return;
    let p;
    if (config.type === 'currency') p = parseCurrency(el.value);
    else if (config.type === 'percent') p = parsePercent(el.value);
    else p = parseMultiplier(el.value);
    if (p !== null) {
      if (config.type === 'currency') el.value = formatCurrency(p);
      else if (config.type === 'percent') el.value = formatPercent(p);
      else el.value = formatMultiplier(p);
    }
  });
}

function parseCurrency(v) {
  if (!v) return null;
  let s = String(v).trim().toLowerCase().replace(/\$/g, '').replace(/,/g, '').replace(/\s+/g, '');
  let m = 1;
  if (/[kmb]$/.test(s)) {
    const suf = s.slice(-1);
    s = s.slice(0, -1);
    if (suf === 'k') m = 1e3;
    if (suf === 'm') m = 1e6;
    if (suf === 'b') m = 1e9;
  }
  const n = Number(s);
  return isFinite(n) ? Math.round(n * m) : null;
}

function formatCurrency(v) { return v === null ? '' : '$' + v.toLocaleString('en-US'); }

function parsePercent(v) {
  if (!v) return null;
  let s = String(v).trim().replace(/%/g, '').replace(/,/g, '').replace(/\s+/g, '');
  const n = Number(s);
  return isFinite(n) ? n : null;
}

function formatPercent(v) { return v === null ? '' : stripTrailingZeros(v) + '%'; }

function parseMultiplier(v) {
  if (!v) return null;
  let s = String(v).trim().toLowerCase().replace(/x/g, '').replace(/,/g, '').replace(/\s+/g, '');
  const n = Number(s);
  return isFinite(n) ? n : null;
}

function formatMultiplier(v) { return v === null ? '' : stripTrailingZeros(v) + 'x'; }

function stripTrailingZeros(n) { return String(parseFloat(Number(n).toFixed(2))); }
