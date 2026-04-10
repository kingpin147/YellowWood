import { fetch } from 'wix-fetch';
import { getSecret } from 'wix-secrets-backend';
import { mediaManager } from 'wix-media-backend';
import wixData from 'wix-data';
import { contacts } from 'wix-crm-backend';

export async function triageProfiles_afterUpdate(item, context) {
  try {
    const webhookUrl = await getSecret('make_triage_webhook');

    if (!webhookUrl) {
      console.error('Missing secret: make_triage_webhook');
      return item;
    }

    const payload = {
      event: 'triage_profile.updated',
      itemId: item._id,
      wixMemberId: item.wix_member_id || null,
      updatedAt: new Date().toISOString(),
      triageProfile: item
    };

    const response = await fetch(webhookUrl, {
      method: 'post',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const body = await response.text();
      console.error('Make webhook failed:', response.status, body);
    }
  } catch (error) {
    console.error('Triage Make webhook error:', error);
  }

  return item;
}

export async function DealScreens_afterInsert(item, context) {
  try {
    const webhookUrl = await getSecret('make_deal_screen_webhook');

    if (!webhookUrl) {
      console.error('Missing secret: make_deal_screen_webhook');
      return item;
    }

    const rawMaterials = Array.isArray(item.marketingMaterials)
      ? item.marketingMaterials
      : [];

    const resolvedMaterials = await Promise.all(
      rawMaterials.map(async function (material, index) {
        const fileUrl =
          typeof material === 'string'
            ? material
            : (material && (material.fileUrl || material.url)) || null;

        if (!fileUrl) {
          return {
            index: index + 1,
            fileUrl: null,
            downloadUrl: null,
            originalFileName: null,
            mimeType: null,
            extension: null
          };
        }

        let originalFileName = null;
        let mimeType = null;

        try {
          const info = await mediaManager.getFileInfo(fileUrl);
          originalFileName = info?.originalFileName || null;
          mimeType = info?.mimeType || null;
        } catch (e) {
          console.error('getFileInfo failed for', fileUrl, e);
        }

        const downloadUrl = await mediaManager.getDownloadUrl(fileUrl);
        const extension = getExtension(originalFileName || fileUrl);

        return {
          index: index + 1,
          fileUrl: fileUrl,
          downloadUrl: downloadUrl,
          originalFileName: originalFileName,
          mimeType: mimeType,
          extension: extension
        };
      })
    );

    let partnerFirstName = item.partnerFirstName || null;
    let partnerLastName = item.partnerLastName || null;
    let partnerEmail = item.partnerEmail || null;
    let partnerType = item.partnerType || null;

    // Fallback for names/email if needed
    if (item.wixMemberId) {
      try {
        const memberResult = await wixData.query('Members/FullData')
          .eq('_id', item.wixMemberId)
          .limit(1)
          .find();

        if (memberResult.items.length > 0) {
          const memberData = memberResult.items[0];

          partnerFirstName = partnerFirstName || memberData.firstName || null;
          partnerLastName = partnerLastName || memberData.lastName || null;
          partnerEmail =
            partnerEmail ||
            memberData.email ||
            memberData.loginEmail ||
            null;
        }
      } catch (e) {
        console.error('Members/FullData lookup failed:', e);
      }
    }

    // Deterministic source of Firm Type: contact extended field custom.firm_type
    if (!partnerType && item.wixContactId) {
      try {
        const contact = await contacts.getContact(item.wixContactId, {
          suppressAuth: true
        });

        const extendedFields =
          contact &&
          contact.info &&
          contact.info.extendedFields
            ? contact.info.extendedFields
            : {};

        const rawPartnerType = extendedFields['custom.firm_type'];

        if (rawPartnerType !== null && rawPartnerType !== undefined && rawPartnerType !== '') {
          partnerType = String(rawPartnerType);
        }

        console.log(
          'DealScreens contact extended fields:',
          JSON.stringify(extendedFields)
        );
      } catch (e) {
        console.error('Contact lookup for custom.firm_type failed:', e);
      }
    }

    const primary = resolvedMaterials[0] || {};

    const payload = {
      event: 'deal_screen.created',
      itemId: item._id,
      wixMemberId: item.wixMemberId || null,
      wixContactId: item.wixContactId || null,
      wixThesisId: item.wixThesisId || null,
      fundThesisName: item.fundThesisName || null,
      partnerType: partnerType || null,
      screenStatus: item.screenStatus || null,
      createdAt: item._createdDate || new Date().toISOString(),

      partnerFirstName: partnerFirstName,
      partnerLastName: partnerLastName,
      partnerEmail: partnerEmail,

      primaryMaterialDownloadUrl: primary.downloadUrl || null,
      primaryMaterialOriginalFileName: primary.originalFileName || null,
      primaryMaterialMimeType: primary.mimeType || null,
      primaryMaterialExtension: primary.extension || null,

      dealScreen: {
        ...item,
        partnerType: partnerType || null,
        partnerFirstName: partnerFirstName,
        partnerLastName: partnerLastName,
        partnerEmail: partnerEmail,
        marketingMaterials: resolvedMaterials
      }
    };

    const response = await fetch(webhookUrl, {
      method: 'post',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const body = await response.text();
      console.error('Deal Screen webhook failed:', response.status, body);
    }
  } catch (error) {
    console.error('Deal Screen afterInsert error:', error);
  }

  return item;
}

function getExtension(nameOrUrl) {
  if (!nameOrUrl) return null;

  const clean = String(nameOrUrl).split('?')[0].split('#')[0];
  const parts = clean.split('.');
  if (parts.length < 2) return null;

  return parts[parts.length - 1].toLowerCase();
}

function normalizeExtendedFieldValue(value) {
  if (value === null || value === undefined) {
    return null;
  }

  // Wrapped typed values from Contacts API
  if (typeof value === 'object') {
    if (value.stringValue) {
      return String(value.stringValue);
    }
    if (value.numberValue !== undefined && value.numberValue !== null) {
      return String(value.numberValue);
    }
    if (value.boolValue !== undefined && value.boolValue !== null) {
      return String(value.boolValue);
    }
    if (Array.isArray(value.values) && value.values.length) {
      return String(value.values[0]);
    }
    if (value.value !== undefined && value.value !== null && value.value !== '') {
      return String(value.value);
    }
    if (value.label) {
      return String(value.label);
    }
  }

  return String(value);
}