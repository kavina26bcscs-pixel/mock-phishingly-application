import { BadgeDefinition, TacticsGuideItem } from '../types/quiz';

export const TACTICS_GUIDE: TacticsGuideItem[] = [
  {
    id: 'tactic-spoofed-domain',
    category: 'Spoofed Domain',
    severity: 'Critical',
    summary: 'Domains that look almost identical to trusted brands using typos, extra words, or lookalike characters.',
    howAttackersDoIt:
      'Attackers register domains like paypa1.com (1 instead of l), rnicrosoft.com (r+n instead of m), or northstar-corps.com (extra s) so a quick glance on a mobile screen misses the difference.',
    realExample: 'service@paypa1-security-center.com pretending to be PayPal Security.',
    howToSpotIt: [
      'Read the domain part after "@" character by character.',
      'Watch for hyphens adding words like "-verify", "-support", or "-secure".',
      'Check if Reply-To points to a completely different domain.',
    ],
  },
  {
    id: 'tactic-urgency',
    category: 'Urgency & Fear',
    severity: 'High',
    summary: 'Artificial countdowns, account suspension threats, or small unpaid fees designed to trigger panic.',
    howAttackersDoIt:
      'By threatening permanent account lockouts in 2 hours or offering a tiny $2.99 customs fee, scammers push victims to act before thinking critically.',
    realExample: '"Your package is held at customs. Pay $2.99 within 48 hours."',
    howToSpotIt: [
      'Pause whenever an email demands action "immediately" or "within 24 hours".',
      'Verify account status by opening the official app—never via the email button.',
      'Be skeptical of unexpected small payment requests.',
    ],
  },
  {
    id: 'tactic-cred-harvest',
    category: 'Credential Harvesting',
    severity: 'Critical',
    summary: 'Fake login portals cloned to capture your username, password, and session tokens.',
    howAttackersDoIt:
      'Links in the email point to lookalike Microsoft 365, Google, or Workday sign-in pages that forward your credentials to the attacker.',
    realExample: 'A "Keep Current Password" button leading to m365-password-portal.org.',
    howToSpotIt: [
      'Inspect the actual URL destination before tapping any login CTA.',
      'Use a password manager—it will refuse to auto-fill on a spoofed domain.',
      'Look for generic greetings like "Dear Employee" or "Valued Customer".',
    ],
  },
  {
    id: 'tactic-bec',
    category: 'CEO Fraud / BEC',
    severity: 'High',
    summary: 'Executive or vendor impersonation requesting confidential wire transfers, payroll changes, or gift cards.',
    howAttackersDoIt:
      'Business Email Compromise (BEC) often contains zero links or malware. Instead, attackers use a display name of a CEO with a free webmail address and claim they are "in a meeting and cannot call".',
    realExample: 'elena.vance.exec@gmail.com asking for a confidential $14,500 wire.',
    howToSpotIt: [
      'Check whether the email comes from your real corporate domain or a personal Gmail/ProtonMail.',
      'Treat "keep this confidential" + "I cannot take calls" as a major red flag.',
      'Confirm financial requests through a second channel (phone or internal chat).',
    ],
  },
  {
    id: 'tactic-attachment',
    category: 'Malicious Attachment',
    severity: 'Critical',
    summary: 'Weaponized files (.html, .iso, .zip, macro-enabled docs) disguised as invoices or voicemails.',
    howAttackersDoIt:
      'Attackers attach .html files that open fake offline login forms in your browser, or .iso/.zip files that hide malware.',
    realExample: 'Invoice_7741_Remittance.html or Voicemail_0492_Secure.iso.',
    howToSpotIt: [
      'Question why an invoice is an .html file instead of a PDF, or why a voicemail is an .iso.',
      'Never enable macros or open unexpected archive files from unknown senders.',
    ],
  },
  {
    id: 'tactic-oauth',
    category: 'OAuth & MFA Fatigue',
    severity: 'Critical',
    summary: 'Tricking you into approving an MFA prompt or granting a rogue third-party app OAuth access.',
    howAttackersDoIt:
      'Attackers spam your phone with MFA pushes, then impersonate IT Helpdesk to convince you to approve a "sync", or send a fake OAuth consent link.',
    realExample: 'IT Helpdesk asking you to approve a pending MFA push to "stop the loop".',
    howToSpotIt: [
      'Never approve an MFA notification you did not just initiate yourself.',
      'Audit connected third-party apps directly in your Google/Microsoft account settings.',
    ],
  },
];

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first-catch',
    title: 'First Catch',
    description: 'Complete your very first phishingly quiz.',
    icon: 'shield-checkmark',
  },
  {
    id: 'eagle-eye',
    title: 'Eagle Eye',
    description: 'Score 100% accuracy in a quiz session.',
    icon: 'eye',
  },
  {
    id: 'streak-5',
    title: '5-In-A-Row',
    description: 'Reach a streak of 5 correct email verdicts.',
    icon: 'flame',
  },
  {
    id: 'clue-hunter',
    title: 'Clue Inspector',
    description: 'Inspect 10+ email headers or links before answering.',
    icon: 'search',
  },
  {
    id: 'cyber-sentinel',
    title: 'Cyber Sentinel',
    description: 'Earn 500+ total XP analyzing emails.',
    icon: 'trophy',
  },
  {
    id: 'veteran-analyst',
    title: 'Veteran Analyst',
    description: 'Analyze 25 or more emails across quizzes.',
    icon: 'ribbon',
  },
];
