import { currentMember } from 'wix-members-frontend';
import wixWindowFrontend from 'wix-window-frontend';
import wixData from 'wix-data';

const FORMATTED_FIELDS = [
  { elementId: 'targetIRR',          fieldId: 'targetIRR',          type: 'percent'  },
  { elementId: 'hardStopMinEBITDA',  fieldId: 'hardStopMinEBITDA',  type: 'percent'  },

  { elementId: 'minimumCheckSize',   fieldId: 'minCheckSize',       type: 'currency' },
  { elementId: 'hardStopMinRevenue', fieldId: 'hardStopMinRevenue', type: 'currency' },
  { elementId: 'hardStopMaxRevenue', fieldId: 'hardStopMaxRevenue', type: 'currency' }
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
      if (!member || !member._id) {
        return null;
      }

      const memberId = member._id;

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
  const dealTypesEl = getElement('dealTypes');
  if (dealTypesEl) {
    dealTypesEl.onChange(() => {
      updateContainerVisibility();
    });
  }
}

function updateContainerVisibility() {
  const dealTypesEl = getElement('dealTypes');
  if (!dealTypesEl) return;

  const selectedTypes = dealTypesEl.value || [];
  
  const hasMinority = selectedTypes.some(t => String(t).startsWith('minority_'));
  const hasControl = selectedTypes.some(t => String(t).startsWith('control_'));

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
}

function attachFormattingHandlers() {
  FORMATTED_FIELDS.forEach(function (config) {
    const el = getElement(config.elementId);
    if (!el) return;

    el.onFocus(function () {
      if (!el.value) return;

      const raw = config.type === 'currency'
        ? parseCurrency(el.value)
        : parsePercent(el.value);

      el.value = raw === null ? '' : String(raw);
    });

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