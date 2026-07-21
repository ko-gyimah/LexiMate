export type User = {
  id: string;
  email: string;
  displayName: string;
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type RiskScore = 'LOW' | 'MEDIUM' | 'HIGH';

export type FlaggedClause = {
  clause: string;
  reason: string;
};

export type ScanSummary = {
  mustDo: string;
  byWhen: string;
  agreeingTo: string;
  consequences: string;
};

export type ScanDocument = {
  id: string;
  targetLanguage: string;
  translatedText: string;
  summary: ScanSummary;
  riskScore: RiskScore;
  flaggedClauses: FlaggedClause[];
  createdAt: string;
};

export type ScanHistoryPage = {
  content: ScanDocument[];
  totalElements: number;
  totalPages: number;
  number: number;
  last: boolean;
};

export type SubscriptionStatus = {
  status: 'NONE' | 'ACTIVE';
  currentPeriodEnd: string | null;
};

export type ApiErrorBody = {
  error: string;
  message: string;
};
