export type Role = "user" | "admin";

export interface Session {
  role: Role | null;
  fullName: string;
  balance: number;
}

const SIGNED_OUT: Session = { role: null, fullName: "", balance: 0 };

/**
 * The signed-in person. Sign-in is not connected yet, so everyone is a visitor;
 * the app shell and the page guards already read the role from here.
 */
export function getSession(): Session {
  return SIGNED_OUT;
}
