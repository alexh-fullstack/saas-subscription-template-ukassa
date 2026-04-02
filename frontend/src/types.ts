export type Plan = {
  code: string;
  name: string;
  description: string;
  price: string;
  period: string;
  features: string[];
  highlighted: boolean;
};

export type PublicConfig = {
  mode: string;
  productName: string;
  productTagline: string;
  supportEmail: string;
  plans: Plan[];
};
