import type { FAQItem } from "../components/sections/FAQSection";

export const trialFaqs: FAQItem[] = [
  {
    question: "Do I need a credit card for the free trial?",
    answer: "No credit card is required. Enter your name, company, country and email address, then set a password. You can try ISO Assistant with up to five users for 30 days."
  },
  {
    question: "Can I request a demo without starting a trial?",
    answer: "Yes. Send your name and email address and we’ll contact you to arrange a guided walkthrough. You can ask us to focus on your standards, documents or audit process."
  },
  {
    question: "What happens after 30 days?",
    answer: "Choose a monthly subscription to continue. Pricing depends on your billing country. Your first standard includes five users. Additional standards and extra users are priced separately."
  }
];

export const homepageFaqs: FAQItem[] = [
  ...trialFaqs,
  {
    question: "What is ISO Assistant?",
    answer:
      "ISO Assistant is practical ISO management software for small businesses that need to manage documents, incidents, NCRs, actions, training, risks, calibration, maintenance and audit evidence without relying on spreadsheets."
  },
  {
    question: "Is ISO Assistant affiliated with the International Organization for Standardization?",
    answer:
      "No. ISO Assistant is an independent software tool and is not affiliated with or endorsed by the International Organization for Standardization."
  },
  {
    question: "Can ISO Assistant guarantee ISO certification?",
    answer:
      "No software can guarantee certification. ISO Assistant helps you manage the records, actions and evidence needed to maintain an ISO management system, but certification depends on your organisation's implementation, controls and audit outcome."
  },
  {
    question: "Which ISO standards can ISO Assistant support?",
    answer:
      "ISO Assistant supports ISO 9001, ISO 14001, ISO 45001, ISO 13485 and ISO 22000. It also supports an integrated management system that combines ISO 9001, ISO 14001 and ISO 45001. The exact requirements depend on your organisation and the standard."
  },
  {
    question: "Is ISO Assistant suitable for small businesses?",
    answer:
      "Yes. ISO Assistant is designed for SMEs that need a simple way to maintain daily ISO records, follow up actions and prepare audit evidence without complex enterprise software."
  },
  {
    question: "Does ISO Assistant replace an ISO consultant?",
    answer:
      "No. ISO Assistant helps organise and maintain your ISO records and workflows. A consultant may still help with interpretation, implementation, internal audits or certification preparation."
  },
  {
    question: "What records can I manage in ISO Assistant?",
    answer:
      "You can manage incidents, NCRs, SOPs, work instructions, training records, objectives, calibration, maintenance, risks and opportunities, audit evidence and related actions."
  }
];
