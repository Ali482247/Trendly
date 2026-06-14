import type { ReactNode } from "react";

export interface PolicySection {
  number: string;
  title: string;
  paragraphs: PolicyParagraph[];
}

export interface PolicyParagraph {
  id: string;
  text: ReactNode;
}

export interface PolicyAppendixRow {
  category: string;
  purpose: string;
  legalBasis: string;
  retention: string;
  recipients: string;
}

export interface PolicyMeta {
  revision: string;
  effectiveDate: string;
  operator: string;
  platformUrl: string;
  contactEmail: string;
  contactAddress: string;
  legalAddress: string;
  postalAddress: string;
  inn: string;
  responsiblePerson: string;
}

export interface PolicyUiStrings {
  documentTitle: string;
  pageHeading: string;
  revisionLabel: string;
  effectiveDateLabel: string;
  operatorLabel: string;
  platformLabel: string;
  platformValuePrefix: string;
  contactEmailLabel: string;
  contactAddressLabel: string;
  introParagraph: string;
  operatorDetailsHeading: string;
  fullNameLabel: string;
  legalAddressLabel: string;
  postalAddressLabel: string;
  innLabel: string;
  responsiblePersonLabel: string;
  appendixHeading: string;
  appendixIntro: string;
  appendixColumns: {
    category: string;
    purpose: string;
    legalBasis: string;
    retention: string;
    recipients: string;
  };
}

export interface PolicyContent {
  meta: PolicyMeta;
  ui: PolicyUiStrings;
  sections: PolicySection[];
  appendixRows: PolicyAppendixRow[];
}
