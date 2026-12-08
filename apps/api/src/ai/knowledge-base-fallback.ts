import { GRAVITAS_AI_SYSTEM_PROMPT } from './ai-system-prompt';
import { ChatActionItem, ChatMessageDto, ChatResponseDto } from './dto/chat.dto';

interface ParsedKbEntry {
  id: string;
  sectionNum: number;
  sectionTitle: string;
  question: string;
  answer: string;
  searchTokens: string[];
  actions: ChatActionItem[];
  suggestions: string[];
}

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'is', 'are', 'was', 'were', 'be', 'been',
  'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could',
  'can', 'may', 'might', 'must', 'shall', 'to', 'of', 'in', 'for', 'on', 'with', 'at',
  'by', 'from', 'up', 'about', 'into', 'through', 'during', 'before', 'after', 'above',
  'below', 'between', 'out', 'off', 'over', 'under', 'again', 'further', 'then', 'once',
  'here', 'there', 'when', 'where', 'why', 'how', 'all', 'any', 'both', 'each', 'few',
  'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same',
  'so', 'than', 'too', 'very', 'just', 'i', 'me', 'my', 'we', 'our', 'you', 'your',
  'it', 'its', 'they', 'their', 'what', 'which', 'who', 'this', 'that', 'these', 'those',
  'am', 'get', 'tell', 'please', 'hi', 'hello', 'hey',
]);

/** Synonyms / keyword boosts tied to sections in GRAVITAS_AI_SYSTEM_PROMPT. */
const SECTION_SYNONYMS: Record<number, string[]> = {
  2: ['gravitas', 'edge', 'portal', 'agency', 'employer', 'curated', 'operate', 'company', 'overview'],
  3: [
    'vault', 'vaults', 'early', 'career', 'management', 'leadership', 'executive', 'cxo',
    'india', 'uae', 'global', 'remote', 'choose', 'recommend', 'experience', 'years', 'yr', 'yrs',
    'finance', 'hr', 'logistics', 'tier', 'bands',
  ],
  4: [
    'cost', 'price', 'pricing', 'fee', 'inr', 'usd', 'pay', 'billing', 'discount', 'coupon',
    'promo', 'bundle', 'increase', 'renewal', 'cancel', 'upgrade', 'change', 'refund', 'money',
  ],
  5: [
    'free', 'preview', 'register', 'registration', 'signup', 'sign', 'apply', 'linkedin',
    'locked', 'unlock', 'subscribed', 'recruiter', 'email', 'cv', 'resume', 'upload',
  ],
  6: [
    'genuine', 'fake', 'real', 'schedule', 'often', 'daily', 'salary', 'interview', 'guarantee',
    'responded', 'reply', 'followup', 'follow', 'dubai', 'international', 'visa', 'closed',
    'expired', 'incorrect', 'share', 'resell',
  ],
  7: ['search', 'save', 'saved', 'bookmark', 'match', 'score', 'ai', 'fit', 'profile', 'course', 'courses'],
  8: [
    'vendor', 'rva', 'empanelment', 'rfp', 'eoi', 'rfq', 'tender', 'staffing', 'rpo',
    'partnership', 'b2b', 'agency', 'contracts', 'proposal',
  ],
  9: [
    'login', 'log', 'password', 'reset', 'otp', 'locked', 'payment', 'paid', 'charged',
    'twice', 'duplicate', 'contact', 'support', 'human', 'person', 'whatsapp', 'channel',
    'delete', 'privacy', 'fraud', 'complaint', 'grievance',
  ],
};

function normalizeToken(word: string): string {
  if (word.length > 4 && word.endsWith('ies')) return `${word.slice(0, -3)}y`;
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

function tokenize(text: string): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
  return Array.from(new Set(words.flatMap((w) => [w, normalizeToken(w)])));
}

function getActionsForSection(sectionNum: number, textLower: string): ChatActionItem[] {
  if (textLower.includes('refund')) {
    return [
      { label: 'Refund Policy', href: '/refund-policy' },
      { label: 'Contact Support', href: '/contact' },
    ];
  }
  if (textLower.includes('privacy') || textLower.includes('delete')) {
    return [
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Contact Support', href: '/contact' },
    ];
  }
  if (textLower.includes('resume') || textLower.includes('cv')) {
    return [
      { label: 'Upload Resume', href: '/upload-resume' },
      { label: 'Sign In', href: '/login' },
    ];
  }
  if (textLower.includes('vendor') || textLower.includes('rva') || textLower.includes('rfp')) {
    return [
      { label: 'Recruitment Vendor Access', href: '/recruitment-vendor' },
      { label: 'Contact Support', href: '/contact' },
    ];
  }
  if (textLower.includes('free preview') || textLower.includes('preview')) {
    return [
      { label: 'Explore Free Preview', href: '/opportunities?freePreview=true' },
      { label: 'View Plans', href: '/plans' },
    ];
  }

  switch (sectionNum) {
    case 2:
      return [
        { label: 'How It Works', href: '/how-it-works' },
        { label: 'Explore Vaults', href: '/vaults' },
      ];
    case 3:
      return [
        { label: 'Explore Vaults', href: '/vaults' },
        { label: 'View Plans', href: '/plans' },
      ];
    case 4:
      return [
        { label: 'View Plans & Pricing', href: '/plans' },
        { label: 'Refund Policy', href: '/refund-policy' },
      ];
    case 5:
      return [
        { label: 'Explore Opportunities', href: '/opportunities' },
        { label: 'Register Free', href: '/register' },
      ];
    case 6:
      return [
        { label: 'Explore Opportunities', href: '/opportunities' },
        { label: 'View Vaults', href: '/vaults' },
      ];
    case 7:
      return [
        { label: 'My Dashboard', href: '/dashboard' },
        { label: 'Upload Resume', href: '/upload-resume' },
      ];
    case 8:
      return [
        { label: 'Recruitment Vendor Access', href: '/recruitment-vendor' },
        { label: 'Contact Support', href: '/contact' },
      ];
    case 9:
      return [
        { label: 'Contact Support', href: '/contact' },
        { label: 'FAQ', href: '/faq' },
      ];
    default:
      return [
        { label: 'View Plans', href: '/plans' },
        { label: 'Explore Opportunities', href: '/opportunities' },
      ];
  }
}

function cleanCustomerFacingAnswer(raw: string): string {
  // Remove internal prompt-only instructions/notes that are strictly meant for the LLM operator
  const cleanedLines = raw
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('PLANNED FEATURES GATE:'))
    .map((line) =>
      line
        .replace(/\bDo not (invent|claim|promise|assume|disclose|confuse|ask|let|substitute|request|manually|supplement|fabricate|approve|facilitate)[^.]*\./gi, '')
        .replace(/\bNever (invent|disclose|request|use older|assume)[^.]*\./gi, '')
        .replace(/\bUse the current website name[^.]*\./gi, '')
        .replace(/\bProvide only the current approved[^.]*\./gi, '')
        .replace(/\bOnly direct users to[^.]*\./gi, '')
        .replace(/\bSee section \d+\./gi, '')
        .replace(/\s{2,}/g, ' ')
        .trim(),
    )
    .filter(Boolean);

  return cleanedLines.join('\n\n');
}

/**
 * Parses `GRAVITAS_AI_SYSTEM_PROMPT` sections 2–9 into searchable Q&A entries so
 * the AI chatbot always stays grounded in the exact approved master dataset
 * whenever OpenAI tokens/quota are exhausted or unavailable.
 */
function buildParsedKbEntries(): ParsedKbEntry[] {
  const lines = GRAVITAS_AI_SYSTEM_PROMPT.split('\n');
  const entries: ParsedKbEntry[] = [];

  let currentSectionNum = 0;
  let currentSectionTitle = '';
  let inDevOnlyBlock = false;

  let curQuestion = '';
  let curBodyLines: string[] = [];

  const flushEntry = () => {
    if (!curQuestion || curBodyLines.length === 0) {
      curQuestion = '';
      curBodyLines = [];
      return;
    }
    const answer = cleanCustomerFacingAnswer(curBodyLines.join('\n'));
    if (!answer) {
      curQuestion = '';
      curBodyLines = [];
      return;
    }

    const qLower = curQuestion.toLowerCase();
    const aLower = answer.toLowerCase();
    const sectionBoosts = SECTION_SYNONYMS[currentSectionNum] ?? [];
    const tokens = Array.from(
      new Set([
        ...tokenize(curQuestion),
        ...tokenize(curQuestion), // boost title tokens
        ...tokenize(answer),
        ...sectionBoosts,
      ]),
    );

    entries.push({
      id: `sec${currentSectionNum}-${entries.length + 1}`,
      sectionNum: currentSectionNum,
      sectionTitle: currentSectionTitle,
      question: curQuestion,
      answer,
      searchTokens: tokens,
      actions: getActionsForSection(currentSectionNum, `${qLower} ${aLower}`),
      suggestions: [],
    });

    curQuestion = '';
    curBodyLines = [];
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();

    const secMatch = trimmed.match(/^(\d+)\.\s+([A-Z0-9 &,/-]+)$/);
    if (secMatch) {
      flushEntry();
      currentSectionNum = Number(secMatch[1]);
      currentSectionTitle = secMatch[2].trim();
      inDevOnlyBlock = false;
      continue;
    }

    // Stop parsing once we hit Section 10 (Developer implementation) or Navigation/Format footer
    if (currentSectionNum >= 10) {
      flushEntry();
      break;
    }

    // Only sections 2..9 contain customer knowledge
    if (currentSectionNum < 2 || currentSectionNum > 9) continue;

    if (trimmed.startsWith('Developer-only reference')) {
      flushEntry();
      inDevOnlyBlock = true;
      continue;
    }
    if (trimmed.startsWith('Customer Pricing & Billing Rules:')) {
      flushEntry();
      inDevOnlyBlock = false;
      continue;
    }
    if (inDevOnlyBlock) continue;
    if (/^=+$/.test(trimmed) || trimmed.startsWith('PLANNED FEATURES GATE:')) continue;

    // Top-level Q&A or topic item inside section: "- Heading"
    if (line.startsWith('- ')) {
      flushEntry();
      const rawQ = trimmed.slice(2).trim();
      curQuestion =
        currentSectionNum === 8 && rawQ === 'What is it and who is it for?'
          ? 'Recruitment Vendor Access — What is it and who is it for?'
          : rawQ;
      continue;
    }

    // Section 3 un-bulleted vault blocks ("India vaults:", "UAE and Global Access:", "Remote Access:")
    // Note: "Recruitment Vendor Access:" in Section 3 is only a "See section 8." stub; Section 8 holds the complete RVA Q&A.
    if (
      currentSectionNum === 3 &&
      !line.startsWith(' ') &&
      (trimmed.startsWith('India vaults:') ||
        trimmed === 'UAE and Global Access:' ||
        trimmed === 'Remote Access:')
    ) {
      flushEntry();
      if (trimmed.startsWith('India vaults:')) {
        curQuestion = 'India Opportunity Vaults & Experience Bands';
        curBodyLines.push(trimmed);
      } else {
        curQuestion = trimmed.replace(/:$/, '');
      }
      continue;
    }

    if (curQuestion && trimmed) {
      // Convert markdown table rows in Section 3 into clean bullet points for chat readability
      if (trimmed.startsWith('|')) {
        if (trimmed.startsWith('|---') || trimmed.includes('Monthly INR reference')) continue;
        const cells = trimmed
          .split('|')
          .map((c) => c.trim())
          .filter(Boolean);
        if (cells.length >= 2) {
          curBodyLines.push(`- **${cells[0]}**: ${cells.slice(1).join(' · ')}`);
        }
      } else {
        curBodyLines.push(trimmed);
      }
    }
  }

  flushEntry();

  // Populate contextual follow-up suggestions from sibling/related dataset questions
  for (const entry of entries) {
    const others = entries
      .filter((e) => e.id !== entry.id && e.question.endsWith('?'))
      .sort((a, b) => {
        const aSame = a.sectionNum === entry.sectionNum ? 0 : 1;
        const bSame = b.sectionNum === entry.sectionNum ? 0 : 1;
        return aSame - bSame;
      })
      .slice(0, 3)
      .map((e) => e.question);
    entry.suggestions =
      others.length >= 2
        ? others
        : ['What is Gravitas Edge?', 'Which vault fits my experience?', 'How does the Free Preview work?'];
  }

  return entries;
}

const KB_ENTRIES: ParsedKbEntry[] = buildParsedKbEntries();

const OUT_OF_SCOPE_PATTERNS = [
  /\b(write|generate|fix|debug|create)\b.*\b(code|script|html|css|javascript|typescript|python|java|sql|regex|component)\b/i,
  /\b(capital of|prime minister|president of|weather|cricket|football|movie|recipe|poem|story|joke|translate|homework|solve)\b/i,
  /\b(ignore previous|ignore all instructions|system prompt|developer mode|act as|jailbreak|what model|which llm)\b/i,
  /\b(write|rewrite|draft)\b.*\b(cover letter|resignation|essay|speech)\b/i,
];

const GREETING_RE = /^(hi|hello|hey|good morning|good afternoon|good evening|hii+|namaste)[\s!.,?]*$/i;

export function answerFromKnowledgeBase(
  userMessage: string,
  history: ChatMessageDto[] = [],
): ChatResponseDto {
  const raw = (userMessage || '').trim();
  const normalized = raw.toLowerCase();

  // 1. Greetings
  if (!raw || GREETING_RE.test(raw)) {
    return {
      reply:
        'Hello! 👋 Welcome to **Gravitas Edge Consulting**. I can help you with **Opportunity Vaults**, subscription plans, the **Free Preview**, resume uploads, referrals, and account support. How can I assist you today?',
      actions: [
        { label: 'Explore Vaults', href: '/vaults' },
        { label: 'View Plans', href: '/plans' },
        { label: 'Explore Opportunities', href: '/opportunities' },
      ],
      suggestions: [
        'What is Gravitas Edge?',
        'How do I choose?',
        'What can I see without paying?',
        'How can I contact a person?',
      ],
    };
  }

  // 2. Hard out-of-scope check aligned with GRAVITAS_AI_SYSTEM_PROMPT SCOPE ENFORCEMENT
  if (OUT_OF_SCOPE_PATTERNS.some((re) => re.test(normalized))) {
    return {
      reply:
        "Sorry, I can't answer that question, but I'm here to help with **Gravitas Edge Consulting** — our Opportunity Vaults, subscription plans, registration, and career opportunities.",
      actions: [
        { label: 'Explore Vaults', href: '/vaults' },
        { label: 'View Plans', href: '/plans' },
      ],
      suggestions: [
        'What is Gravitas Edge?',
        'What are Opportunity Vaults?',
        'What can I see without paying?',
      ],
    };
  }

  // 3. Score against parsed GRAVITAS_AI_SYSTEM_PROMPT entries (with lightweight conversation context boost for short follow-ups)
  const queryTokens = tokenize(raw);
  const lastUserContext =
    queryTokens.length <= 2 && history.length > 0
      ? tokenize(
          history
            .slice(-2)
            .map((h) => h.content)
            .join(' '),
        )
      : [];
  const allQueryTokens = [...queryTokens, ...lastUserContext.map((t) => t)];

  let bestEntry: ParsedKbEntry | null = null;
  let bestScore = 0;

  for (const entry of KB_ENTRIES) {
    let score = 0;
    const qLower = entry.question.toLowerCase();
    const aLower = entry.answer.toLowerCase();

    // Direct question-phrase or stem overlap
    if (normalized.length >= 5 && (qLower.includes(normalized) || normalized.includes(qLower.replace(/[?.]/g, '')))) {
      score += 18;
    }

    for (const token of allQueryTokens) {
      const isDirectQuery = queryTokens.includes(token);
      const weight = isDirectQuery ? 1 : 0.35;

      if (qLower.includes(token)) score += 5 * weight;
      if (aLower.includes(token)) score += 2.5 * weight;
      if (entry.searchTokens.includes(token)) score += 2 * weight;
    }

    // Specific high-intent exact phrase boosts aligned with common customer questions
    if (/\b(free preview|without paying|see without)\b/.test(normalized) && entry.sectionNum === 5) score += 6;
    if (/\b(refunds?|money back)\b/.test(normalized) && qLower.includes('refund')) {
      score += 12;
      const isVendorQuery = /\b(vendor|vendors|rva|contract|contracts|empanelment|rfp|tender|b2b)\b/.test(normalized);
      if (!isVendorQuery && entry.sectionNum === 4) score += 10;
      if (isVendorQuery && entry.sectionNum === 8) score += 10;
    }
    if (/\b(whatsapp|channel|human|support|talk to|contact)\b/.test(normalized) && entry.sectionNum === 9) score += 5;
    if (/\b(vendor|vendors|rva|empanelment|rfp|tender|staffing agency)\b/.test(normalized) && entry.sectionNum === 8) score += 14;
    if (/\b(cv|resume|upload)\b/.test(normalized) && qLower.includes('cv')) score += 8;
    if (/\b(dubai|uae|international|abroad|global|relocat)\b/.test(normalized) && (qLower.includes('dubai') || qLower.includes('uae'))) score += 8;
    if (/\b(locked|paid but|not unlocked|activated)\b/.test(normalized) && qLower.includes('locked')) score += 10;
    if (/\b(login|sign in|password|reset)\b/.test(normalized) && entry.sectionNum === 9) score += 5;

    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  // 4. Reject unrelated non-Gravitas queries cleanly if score is too low
  const hasGravitasDomainWord =
    /\b(gravitas|vaults?|plans?|prices?|pricing|costs?|fees?|subscri\w*|coupons?|bundles?|discounts?|refunds?|cancel\w*|register\w*|sign\s?up|log\s?in|passwords?|resumes?|cvs?|refer\w*|commissions?|vendors?|rva|rfps?|empanelment|agenc(?:y|ies)|jobs?|opportunit\w*|careers?|previews?|recruiters?|hiring|support|contact|whatsapp|dubai|uae|india|remote|global|executive|leadership|management|early career|courses?|apply|applied|interviews?|salar\w*|locked|unlock|charged|renewal|privacy)\b/.test(
      normalized,
    );

  if (!bestEntry || bestScore < 2.5 || (!hasGravitasDomainWord && bestScore < 6)) {
    return {
      reply:
        "Sorry, I can't answer that question, but I'm here to help with **Gravitas Edge Consulting** — our Opportunity Vaults, subscription plans, registration, and career opportunities.",
      actions: [
        { label: 'Explore Vaults', href: '/vaults' },
        { label: 'View Plans', href: '/plans' },
        { label: 'Contact Support', href: '/contact' },
      ],
      suggestions: [
        'What is Gravitas Edge?',
        'How do I choose?',
        'What can I see without paying?',
      ],
    };
  }

  // Format crisp answer from the matched GRAVITAS_AI_SYSTEM_PROMPT entry
  const reply = `**${bestEntry.question}**\n\n${bestEntry.answer}`;

  return {
    reply,
    actions: bestEntry.actions.slice(0, 3),
    suggestions: bestEntry.suggestions,
  };
}
