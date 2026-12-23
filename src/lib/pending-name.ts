const KEY = "goobye.pendingName";

/** The name typed on the Register form, kept in this browser only until the account exists. */
export const pendingName = {
  save(name: string) {
    try {
      window.localStorage.setItem(KEY, name);
    } catch {
      // Storage can be blocked; the Welcome page then simply starts empty.
    }
  },
  read(): string {
    try {
      return window.localStorage.getItem(KEY) ?? "";
    } catch {
      return "";
    }
  },
  clear() {
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      // Nothing to clear.
    }
  },
};
