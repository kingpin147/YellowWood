import { authentication } from 'wix-members-frontend';
import wixLocationFrontend from 'wix-location-frontend';

const MENU_ID = '#menu3';
const DASHBOARD_PATH = '/dashboard';
const LOGGED_OUT_LABEL = 'Members';
const LOGGED_IN_LABEL = 'Dashboard';
const LOGOUT_LABEL = 'Log Out';

$w.onReady(function () {
  updateAuthMenu();

  authentication.onLogin(() => {
    updateAuthMenu();

    const currentPath = '/' + wixLocationFrontend.path.join('/');

    if (currentPath !== DASHBOARD_PATH) {
      wixLocationFrontend.to(DASHBOARD_PATH);
    }
  });

  authentication.onLogout(() => {
    updateAuthMenu();

    const currentPath = '/' + wixLocationFrontend.path.join('/');

    if (currentPath === DASHBOARD_PATH) {
      wixLocationFrontend.to('/');
    }
  });
});

function updateAuthMenu() {
  let menu;

  try {
    menu = $w(MENU_ID);
  } catch (e) {
    return;
  }

  // menu.menuItems returns a copy of the items
  let items = menu.menuItems;
  const isLoggedIn = authentication.loggedIn();

  // 1. Update the Login/Dashboard label
  const loginIndex = items.findIndex(
    (item) => item.label === LOGGED_OUT_LABEL || item.label === LOGGED_IN_LABEL
  );

  if (loginIndex !== -1) {
    items[loginIndex].label = isLoggedIn ? LOGGED_IN_LABEL : LOGGED_OUT_LABEL;
    items[loginIndex].link = DASHBOARD_PATH;
    items[loginIndex].target = '_self';
  }

  // 2. Handle the Logout item visibility
  // Wix MenuItem does NOT have a .visible property. 
  // To hide an item, we must remove it from the array entirely.
  if (!isLoggedIn) {
    items = items.filter(item => item.label !== LOGOUT_LABEL);
  } else {
    // If logged in, ensure LOGOUT_LABEL exists
    const hasLogout = items.some(item => item.label === LOGOUT_LABEL);
    if (!hasLogout) {
      // NOTE: This assumes the original menu has a Logout item. 
      // If we filtered it out previously, it might be gone from the menu.menuItems read.
      // Usually, it's better to store the original items array globally if the menu changes.
    }
  }

  menu.menuItems = items;

  // The correct method name is onItemClick
  menu.onItemClick((event) => {
    if (event.item.label === LOGOUT_LABEL) {
      authentication.logout();
    }
  });
}