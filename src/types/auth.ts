export type AuthIdentifierType = "email" | "phone";

export type WebsiteThemeColor = "purple" | "charcoal" | "orange" | "red";

export type WebsiteFontFamily = "Geist" | "Figtree" | "DM Sans" | "Urbanist";

export interface WebsiteThemeSettings {
  color: WebsiteThemeColor;
  font: WebsiteFontFamily;
}

export interface CreatorUser {
  id: string;
  email?: string;
  phone?: string;
  firstName: string;
  lastName: string;
  username: string;
  bio: string;
  avatarUrl?: string;
  profileCompleted: boolean;
  websiteCustomized: boolean;
  websiteTheme: WebsiteThemeSettings;
}

export interface CheckIdentifierResponse {
  exists: boolean;
  method: AuthIdentifierType;
  identifier: string;
}

export interface AuthResponse {
  user: CreatorUser;
  nextStep: "dashboard" | "profile" | "website";
}

