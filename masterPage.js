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

  const items = [...menu.menuItems];
  const isLoggedIn = authentication.loggedIn();

  const loginIndex = items.findIndex(
    (item) => item.label === LOGGED_OUT_LABEL || item.label === LOGGED_IN_LABEL
  );

  const logoutIndex = items.findIndex(
    (item) => item.label === LOGOUT_LABEL
  );

  if (loginIndex !== -1) {
    items[loginIndex].label = isLoggedIn ? LOGGED_IN_LABEL : LOGGED_OUT_LABEL;
    items[loginIndex].link = DASHBOARD_PATH;
    items[loginIndex].target = '_self';
  }

  if (logoutIndex !== -1) {
    if (isLoggedIn) {
      items[logoutIndex].link = '#';
      items[logoutIndex].target = '_self';
      items[logoutIndex].visible = true;
    } else {
      items[logoutIndex].link = '#';
      items[logoutIndex].target = '_self';
      items[logoutIndex].visible = false;
    }
  }

  menu.menuItems = items;

  menu.onItemClicked((event) => {
    if (event.item.label === LOGOUT_LABEL) {
      authentication.logout();
      return;
    }

    if (event.item.label === LOGGED_OUT_LABEL || event.item.label === LOGGED_IN_LABEL) {
      wixLocationFrontend.to(DASHBOARD_PATH);
    }
  });
}