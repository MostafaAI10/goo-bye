export type Role = "user" | "admin";

/** The signed-in person as the server knows them. The role never comes from the browser. */
export interface Me {
  role: Role;
  fullName: string;
  email: string;
  balance: number;
}

/** Name to show for a person, falling back to their e-mail. */
export function displayName(me: Me): string {
  return me.fullName || me.email;
}
