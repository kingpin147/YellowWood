import { currentMember } from 'wix-members-frontend';
import wixWindowFrontend from 'wix-window-frontend';
import wixData from 'wix-data';

$w.onReady(function () {
  if (wixWindowFrontend.rendering.env !== 'browser') {
    return;
  }

  const ds = $w('#dealScreenSubmitDs');

  ds.onBeforeSave(function () {
    return currentMember.getMember({ fieldsets: ['FULL'] })
      .then(function (member) {
        if (!member || !member._id) {
          throw new Error('No logged-in member found.');
        }

        ds.setFieldValue('wixMemberId', member._id);

        if (member.contactId) {
          ds.setFieldValue('wixContactId', member.contactId);
        }

        ds.setFieldValue('screenStatus', 'uploaded');
        ds.setFieldValue(
          'title',
          'Deal Screen - ' + member._id + ' - ' + new Date().toISOString()
        );

        // Built-in contact fields from the logged-in member
        const firstName =
          member.contactDetails && member.contactDetails.firstName
            ? member.contactDetails.firstName
            : '';

        const lastName =
          member.contactDetails && member.contactDetails.lastName
            ? member.contactDetails.lastName
            : '';

        const emailValue =
          member.loginEmail ||
          (
            member.contactDetails &&
            Array.isArray(member.contactDetails.emails) &&
            member.contactDetails.emails.length > 0
              ? member.contactDetails.emails[0]
              : ''
          );

        if (firstName) {
          ds.setFieldValue('partnerFirstName', firstName);
        }

        if (lastName) {
          ds.setFieldValue('partnerLastName', lastName);
        }

        if (emailValue) {
          ds.setFieldValue('partnerEmail', emailValue);
        }

        // Optional frontend attempt to set partnerType if present on member object
        const partnerType = extractFirmType(member);
        if (partnerType) {
          ds.setFieldValue('partnerType', partnerType);
        }

        // Link to the active thesis/profile
        return wixData.query('triageProfiles')
          .eq('wix_member_id', member._id)
          .limit(1)
          .find()
          .then(function (result) {
            if (result.items.length > 0) {
              const thesis = result.items[0];

              ds.setFieldValue('wixThesisId', thesis._id);

              if (thesis.fundThesisName) {
                ds.setFieldValue('fundThesisName', thesis.fundThesisName);
              }
            }

            return true;
          });
      });
  });
});

function extractFirmType(member) {
  const customFields =
    member &&
    member.contactDetails &&
    member.contactDetails.customFields
      ? member.contactDetails.customFields
      : {};

  if (
    customFields.firm_type &&
    customFields.firm_type.value !== null &&
    customFields.firm_type.value !== undefined &&
    customFields.firm_type.value !== ''
  ) {
    return normalizeCustomFieldValue(customFields.firm_type.value);
  }

  if (
    customFields['custom.firm_type'] &&
    customFields['custom.firm_type'].value !== null &&
    customFields['custom.firm_type'].value !== undefined &&
    customFields['custom.firm_type'].value !== ''
  ) {
    return normalizeCustomFieldValue(customFields['custom.firm_type'].value);
  }

  for (const field of Object.values(customFields)) {
    if (
      field &&
      field.name === 'Firm Type' &&
      field.value !== null &&
      field.value !== undefined &&
      field.value !== ''
    ) {
      return normalizeCustomFieldValue(field.value);
    }
  }

  return null;
}

function normalizeCustomFieldValue(value) {
  if (Array.isArray(value)) {
    return value.length ? String(value[0]) : null;
  }

  if (typeof value === 'object' && value !== null) {
    if ('value' in value && value.value) {
      return String(value.value);
    }
    if ('label' in value && value.label) {
      return String(value.label);
    }
  }

  return value !== null && value !== undefined ? String(value) : null;
}