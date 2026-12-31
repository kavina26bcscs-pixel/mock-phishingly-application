import { BadgeDefinition, CyberTipItem, TacticsGuideItem } from '../models';

export const TACTICS_GUIDE: TacticsGuideItem[] = [
  {
    id: 'module-phishing-emails',
    category: 'Phishing Emails',
    severity: 'High',
    summary:
      'Deceptive messages designed to trick recipients into revealing credentials, financial details, or sensitive data.',
    howAttackersDoIt:
      'Attackers craft emails that imitate trusted brands—banks, cloud storage, HR portals, or delivery couriers—combining familiar logos with a plausible pretext so you act before verifying.',
    realExample:
      '"Unusual sign-in detected from Frankfurt. Verify your identity within 24 hours."',
    howToSpotIt: [
      'Check whether you actually expected this email or initiated the action.',
      'Look for generic greetings like "Dear Valued Customer" or "Attention User".',
      'Verify account alerts by opening the official app or typing the website URL yourself.',
    ],
  },
  {
    id: 'module-email-spoofing',
    category: 'Email Spoofing',
    severity: 'Critical',
    summary:
      'Forging sender display names, lookalike domains, or Reply-To headers to impersonate trusted organizations.',
    howAttackersDoIt:
      'Scammers register typosquatted domains like paypa1-security-center.com (1 instead of l) or northstar-corps.com (extra s), or set a CEO display name on a free Gmail/ProtonMail address.',
    realExample: 'service@paypa1-security-center.com with Reply-To: claims-desk@mail-verify-support.net.',
    howToSpotIt: [
      'Read the domain after "@" character by character—never trust the display name alone.',
      'Watch for hyphenated add-ons like "-verify", "-support", or "-secure".',
      'Inspect the Reply-To header to see if replies route to an unrelated external domain.',
    ],
  },
  {
    id: 'module-suspicious-links',
    category: 'Suspicious Links',
    severity: 'Critical',
    summary:
      'Buttons and hyperlinks whose visible text hides a different, malicious destination URL.',
    howAttackersDoIt:
      'An email button may display "https://www.paypal.com/myaccount" while the actual destination points to an unencrypted http:// site or a credential-harvesting domain pre-filled with your email.',
    realExample:
      'Displayed: https://login.microsoftonline.com → Actual: https://m365-password-portal.org/sso/login',
    howToSpotIt: [
      'Long-press or preview any link on mobile before tapping it.',
      'Check the root domain right before the first "/" (e.g., evil-site.com vs. paypal.com).',
      'Be wary of unencrypted http:// links asking for login or payment details.',
    ],
  },
  {
    id: 'module-fake-attachments',
    category: 'Fake Attachments',
    severity: 'Critical',
    summary:
      'Weaponized files (.html, .iso, .zip, macro-enabled docs) disguised as invoices, receipts, or voicemails.',
    howAttackersDoIt:
      'Attackers attach .html files that open fake offline login forms in your browser, or .iso disk images disguised as encrypted voicemails to bypass email gateway scanners.',
    realExample: 'Invoice_7741_Remittance.html or Voicemail_0492_Secure.iso.',
    howToSpotIt: [
      'Question why an invoice is an .html file instead of a PDF, or why a voicemail is an .iso.',
      'Never enable macros in unexpected Word or Excel attachments.',
      'Confirm unexpected invoices with the vendor through a known phone number.',
    ],
  },
  {
    id: 'module-social-engineering',
    category: 'Social Engineering',
    severity: 'High',
    summary:
      'Psychological manipulation—urgency, fear, authority, or financial lures—used to bypass critical thinking.',
    howAttackersDoIt:
      'In Business Email Compromise (BEC), attackers impersonate executives claiming they are "in a confidential meeting and cannot take calls", or flood your phone with MFA prompts until you tap Approve.',
    realExample:
      '"I need an urgent $14,500 vendor wire today. Keep this strictly between us."',
    howToSpotIt: [
      'Pause whenever an email demands secrecy ("keep this between us") or "cannot call".',
      'Treat artificial 2-hour or 24-hour countdowns as a major red flag.',
      'Never approve an unexpected MFA push notification—even if someone claiming to be IT asks.',
    ],
  },
  {
    id: 'module-warning-signs',
    category: 'Common Warning Signs',
    severity: 'Moderate',
    summary:
      'A quick-reference checklist of red flags to inspect before clicking, replying, or downloading.',
    howAttackersDoIt:
      'Most phishing emails combine multiple small anomalies: mismatched domains, unusual tone, urgent deadlines, tiny fee lures ($2.99), or requests for passwords and gift cards.',
    realExample:
      'A $2.99 customs fee link + unofficial .info domain + 48-hour return threat.',
    howToSpotIt: [
      'Mismatched sender domain or Reply-To address.',
      'Urgent threats, countdowns, or too-good-to-be-true stipends/prizes.',
      'Requests for passwords, MFA codes, banking details, or wire transfers.',
      'Unexpected .html, .iso, .zip, or macro-enabled attachments.',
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

export const CYBERSECURITY_TIPS: CyberTipItem[] = [
  {
    id: 'tip-password-manager',
    title: 'Use a Password Manager',
    category: 'Credential Defense',
    guidance:
      'Password managers only auto-fill credentials on the exact legitimate domain. If a site is a lookalike (e.g., paypa1-security.com), auto-fill will refuse to trigger—giving you an instant warning.',
    actionStep: 'Enable unique, 14+ character passwords for every account.',
    icon: 'key',
  },
  {
    id: 'tip-mfa-passkeys',
    title: 'Prefer Passkeys or Hardware Keys',
    category: 'Account Security',
    guidance:
      'SMS codes and push notifications can be phished or spammed (MFA fatigue). FIDO2 passkeys and hardware security keys bind authentication to the real domain cryptographically.',
    actionStep: 'Switch critical email and banking accounts to passkeys or authenticator apps.',
    icon: 'finger-print',
  },
  {
    id: 'tip-out-of-band',
    title: 'Verify Financial Requests Out-of-Band',
    category: 'BEC Prevention',
    guidance:
      'Never approve wire transfers, gift cards, or payroll changes based solely on an email—even if it appears to come from your CEO or a known vendor.',
    actionStep: 'Call the requester using a known, trusted phone number before acting.',
    icon: 'call',
  },
  {
    id: 'tip-direct-navigation',
    title: 'Navigate Directly, Never via Email Buttons',
    category: 'Link Hygiene',
    guidance:
      'When you receive an urgent security or delivery alert, close the email and open the official mobile app or type the company URL directly into your browser.',
    actionStep: 'Bookmark your bank, cloud, and HR portals for one-tap safe access.',
    icon: 'globe',
  },
  {
    id: 'tip-attachment-safety',
    title: 'Quarantine Unexpected Attachments',
    category: 'Malware Defense',
    guidance:
      'Legitimate invoices rarely arrive as .html, .iso, .zip, or macro-enabled .docm files. Opening them can run scripts or harvest credentials locally.',
    actionStep: 'Verify unexpected attachments with the sender before downloading.',
    icon: 'document-lock',
  },
  {
    id: 'tip-report-phishing',
    title: 'Report & Delete Suspicious Emails',
    category: 'Team Defense',
    guidance:
      'Reporting phishing helps your IT/security team block the sender domain and warn colleagues who received the same lure.',
    actionStep: 'Use your mail client’s "Report Phishing" button instead of just deleting.',
    icon: 'flag',
  },
];
