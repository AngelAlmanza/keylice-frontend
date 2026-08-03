export type LicenseType = "PERMANENT" | "SUBSCRIPTION";
export type ValidationMode = "OFFLINE_SIGNED" | "ONLINE_PERIODIC";

export interface License {
  id: string;
  productID: string;
  key: string;
  type: LicenseType;
  validationMode: ValidationMode;
  status: string;
  expiresAt?: string;
  maxActivations: number;
  revision: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLicenseInput {
  productID: string;
  type: LicenseType;
  validationMode: ValidationMode;
  expiresAt?: string;
  maxActivations: number;
}

export interface UpdateLicenseInput {
  type: LicenseType;
  validationMode: ValidationMode;
  expiresAt?: string;
  maxActivations: number;
}

export interface Activation {
  id: string;
  licenseID: string;
  deviceFingerprint: string;
  deviceName: string;
  status: "ACTIVE" | "INACTIVE";
  activatedAt: string;
  lastValidationAt: string;
  deactivatedAt?: string;
}

export interface BulkActivationsResult {
  licenseID: string;
  affected: number;
}
