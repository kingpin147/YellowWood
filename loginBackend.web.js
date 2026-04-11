import { Permissions, webMethod } from "wix-web-module";
import { authentication } from "wix-members-backend";

export const myGenerateSessionTokenFunction = webMethod(
  Permissions.Anyone,
  (email) => {
    return authentication
      .generateSessionToken(email)
      .then((sessionToken) => {
        return sessionToken;
      })
      .catch((error) => {
        console.error(error);
      });
  },
);

