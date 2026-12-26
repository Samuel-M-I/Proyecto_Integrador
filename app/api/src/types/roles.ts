export const USER_ROLES =['admin','freelancer','client'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const REGISTERABLE_ROLES =['client','freelancer'] as const;
export type RegisterableRole = (typeof REGISTERABLE_ROLES)[number];