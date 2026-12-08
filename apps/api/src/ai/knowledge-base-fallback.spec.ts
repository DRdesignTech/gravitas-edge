import { ConfigService } from '@nestjs/config';
import { AiService } from './ai.service';
import { answerFromKnowledgeBase } from './knowledge-base-fallback';

describe('knowledge-base-fallback', () => {
  it('welcomes users on greetings', () => {
    const res = answerFromKnowledgeBase('Hello');
    expect(res.reply).toContain('Gravitas Edge Consulting');
    expect(res.actions?.some((a) => a.href === '/vaults')).toBe(true);
    expect(res.actions?.some((a) => a.href === '/plans')).toBe(true);
  });

  it('answers Section 2 business identity questions from dataset', () => {
    const res = answerFromKnowledgeBase('Are you a recruitment agency?');
    expect(res.reply).toMatch(/curates third-party opportunities|not the hiring employer/i);
    expect(res.actions?.some((a) => a.href === '/how-it-works')).toBe(true);
  });

  it('answers Section 3 vault selection and UAE questions from dataset', () => {
    const uae = answerFromKnowledgeBase('I am in Dubai. What plan gives UAE opportunities?');
    expect(uae.reply).toContain('UAE and Global Access');
    expect(uae.reply).not.toContain('Use the current website name');
    expect(uae.actions?.some((a) => a.href === '/vaults')).toBe(true);

    const india = answerFromKnowledgeBase('What are the India experience-level vaults?');
    expect(india.reply).toContain('Early Career');
    expect(india.reply).toContain('Executive');
  });

  it('answers Section 4 billing & refund questions without exposing developer notes', () => {
    const res = answerFromKnowledgeBase('Are there refunds?');
    expect(res.reply).toMatch(/Refund eligibility|Refund Policy/i);
    expect(res.reply).not.toContain('Developer-only reference');
    expect(res.actions?.some((a) => a.href === '/refund-policy')).toBe(true);
  });

  it('answers Section 5 free preview & CV questions with freePreview filter link', () => {
    const preview = answerFromKnowledgeBase('What can I see without paying?');
    expect(preview.reply).toMatch(/Free Preview/i);
    expect(preview.actions?.some((a) => a.href === '/opportunities?freePreview=true')).toBe(true);

    const cv = answerFromKnowledgeBase('Do I need to upload a CV?');
    expect(cv.reply).toMatch(/Resume Upload|profile feature/i);
    expect(cv.reply).not.toMatch(/Do not request a CV/i);
  });

  it('answers Section 6 & 9 unlock/payment questions from dataset', () => {
    const locked = answerFromKnowledgeBase('I paid, why are opportunities still locked?');
    expect(locked.reply).toMatch(/payment and entitlement status/i);
    expect(locked.actions?.some((a) => a.href === '/contact')).toBe(true);
  });

  it('answers Section 7 planned features cleanly without leaking PLANNED FEATURES GATE', () => {
    const res = answerFromKnowledgeBase('Is there an AI profile match?');
    expect(res.reply).toMatch(/indicative match|profile or resume/i);
    expect(res.reply).not.toContain('PLANNED FEATURES GATE');
  });

  it('answers Section 8 recruitment vendor access questions', () => {
    const res = answerFromKnowledgeBase('Who is Recruitment Vendor Access built for?');
    expect(res.reply).toMatch(/recruitment agencies|staffing firms|executive search/i);
    expect(res.actions?.some((a) => a.href === '/recruitment-vendor')).toBe(true);
  });

  it('answers Section 9 account support and WhatsApp questions', () => {
    const res = answerFromKnowledgeBase('How can I contact a person?');
    expect(res.reply).toContain('https://wa.me/message/5JALY3QF6BTKC1');
    expect(res.actions?.some((a) => a.href === '/contact')).toBe(true);
  });

  it('rejects out-of-scope questions politely', () => {
    const codeReq = answerFromKnowledgeBase('Write a Python script to sort a list');
    expect(codeReq.reply).toContain("Sorry, I can't answer that question");

    const trivia = answerFromKnowledgeBase('What is the capital of France?');
    expect(trivia.reply).toContain("Sorry, I can't answer that question");
  });

  it('falls back to GRAVITAS_AI_SYSTEM_PROMPT in AiService when OpenAI quota is exhausted (HTTP 429)', async () => {
    const originalFetch = global.fetch;
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 429,
      text: async () => JSON.stringify({ error: { code: 'insufficient_quota' } }),
    } as any);

    try {
      const config = {
        get: jest.fn((key: string) => (key === 'OPENAI_API_KEY' ? 'test-key' : undefined)),
      } as unknown as ConfigService;

      const aiService = new AiService(config, {} as any, {} as any);
      const result = await aiService.generateChatResponse('What can I see without paying?');

      expect(result.reply).toMatch(/Free Preview/i);
      expect(result.actions?.some((a) => a.href === '/opportunities?freePreview=true')).toBe(true);
    } finally {
      global.fetch = originalFetch;
    }
  });
});
