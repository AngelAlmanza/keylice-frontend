export interface Product {
  id: string;
  name: string;
  code: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductInput {
  name: string;
  code: string;
  description: string;
}

export interface LicenseSummary {
  id: string;
  productID: string;
  type: "PERMANENT" | "SUBSCRIPTION";
  validationMode: "OFFLINE_SIGNED" | "ONLINE_PERIODIC";
  status: string;
  expiresAt?: string;
  maxActivations: number;
  revision: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductWithLicenses {
  product: Product;
  licenses: LicenseSummary[];
}
