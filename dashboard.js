import { currentMember } from 'wix-members-frontend';
import wixData from 'wix-data';

$w.onReady(function () {
  $w('#triageStatusText').text = '';

  currentMember.getMember()
    .then((member) => {
      if (!member || !member._id) {
        $w('#triageStatusText').text = 'Sign in to complete your setup.';
        $w('#openTriageButton').label = 'Complete Setup';
        return null;
      }

      return wixData.query('triageProfiles')
        .eq('wix_member_id', member._id)
        .limit(1)
        .find();
    })
    .then((result) => {
      if (!result) return;

      if (result.items.length > 0) {
        $w('#triageStatusText').text = 'Setup complete. You can update your investment preferences anytime.';
        $w('#openTriageButton').label = 'Update Preferences';
      } else {
        $w('#triageStatusText').text = 'Setup incomplete. Complete Triage to save your investment preferences.';
        $w('#openTriageButton').label = 'Complete Setup';
      }
    })
    .catch(() => {
      $w('#triageStatusText').text = 'Unable to load setup status right now.';
      $w('#openTriageButton').label = 'Complete Setup';
    });
});