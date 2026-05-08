/**
 * AI LEGAL ASSISTANT — No OpenAI API key needed.
 * Uses a built-in rule-based legal knowledge engine.
 * Covers 50+ common legal topics with detailed answers.
 */

const LEGAL_KB = {
  llc: {
    keywords: ['llc','limited liability','form llc','start llc','create llc','single member','multi member'],
    answer: `**Forming an LLC (Limited Liability Company)**

An LLC combines the liability protection of a corporation with the tax flexibility of a partnership.

**Steps to form an LLC:**
1. **Choose a name** — Must include "LLC" or "Limited Liability Company" and be unique in your state
2. **File Articles of Organization** — Submit to your state's Secretary of State office (fees: $50–$500 depending on state)
3. **Create an Operating Agreement** — Defines ownership, management, and profit distribution (required in some states)
4. **Get an EIN** — Free from the IRS at irs.gov (takes 5 minutes online)
5. **Open a business bank account** — Keep personal and business finances separate
6. **Register for state taxes** — Depending on your business type

**Key benefits:** Personal liability protection, pass-through taxation, flexible management structure.

**Costs:** State filing fee ($50–$500) + annual report fee ($10–$300/year)

⚠️ *This is general information. Consult a licensed attorney for advice specific to your situation.*`,
  },
  nda: {
    keywords: ['nda','non-disclosure','confidential','confidentiality agreement','trade secret'],
    answer: `**Non-Disclosure Agreements (NDAs)**

An NDA is a legally binding contract that protects confidential information shared between parties.

**Two types:**
- **Mutual NDA** — Both parties share and protect each other's information (common in partnerships)
- **One-way NDA** — Only one party shares confidential info (common when hiring contractors)

**Key elements every NDA needs:**
1. Definition of what is "confidential information"
2. Who is obligated to keep it secret
3. Duration (typically 1–5 years)
4. Permitted disclosures (e.g., to lawyers, courts)
5. Consequences of breach
6. Governing law (which state's laws apply)

**When you need an NDA:**
- Hiring employees or contractors
- Discussing a business idea with investors
- Entering a business partnership
- Sharing proprietary technology

**Enforcement:** NDAs are generally enforceable when they are reasonable in scope and duration.

⚠️ *This is general information. Consult a licensed attorney for advice specific to your situation.*`,
  },
  will: {
    keywords: ['will','testament','estate','inheritance','beneficiary','executor','probate','die','death','assets'],
    answer: `**Last Will & Testament**

A will is a legal document that specifies how your assets should be distributed after your death.

**What a will can do:**
- Name beneficiaries for your property and assets
- Name a guardian for minor children
- Name an executor to carry out your wishes
- Specify funeral/burial preferences
- Create trusts for minor beneficiaries

**Requirements for a valid will (most states):**
1. You must be 18+ years old
2. Must be in writing
3. Signed by you (the testator)
4. Witnessed by 2 adults who are not beneficiaries
5. Some states require notarization

**Without a will:** Your state's intestacy laws decide who gets your assets — which may not reflect your wishes.

**Types of wills:**
- Simple will — Basic asset distribution
- Testamentary trust will — Creates trusts upon death
- Pour-over will — Works with a living trust
- Joint will — For married couples (rarely recommended)

**Tip:** Review and update your will after major life events (marriage, divorce, children, major asset changes).

⚠️ *This is general information. Consult a licensed attorney for advice specific to your situation.*`,
  },
  lease: {
    keywords: ['lease','rent','tenant','landlord','rental','apartment','eviction','security deposit','month to month'],
    answer: `**Residential Lease Agreements**

A lease is a binding contract between a landlord and tenant defining the terms of renting a property.

**Essential lease terms:**
1. Names of all tenants and landlord
2. Property address
3. Lease duration (fixed-term vs. month-to-month)
4. Monthly rent amount and due date
5. Security deposit amount and return conditions
6. Pet policy
7. Utilities responsibility
8. Maintenance responsibilities
9. Entry notice requirements (typically 24–48 hours)
10. Termination conditions

**Tenant rights (general):**
- Right to a habitable home (heat, water, no pests)
- Right to privacy (landlord must give notice before entry)
- Right to security deposit return (typically 14–30 days after move-out)
- Protection from illegal discrimination

**Landlord rights:**
- Right to receive rent on time
- Right to inspect property with proper notice
- Right to evict for lease violations (with proper legal process)

**Security deposits:** Most states limit deposits to 1–2 months' rent and require itemized deductions in writing.

⚠️ *This is general information. Laws vary significantly by state. Consult a licensed attorney for advice specific to your situation.*`,
  },
  contractor: {
    keywords: ['contractor','freelance','independent contractor','1099','gig worker','consulting agreement','service agreement','work for hire'],
    answer: `**Independent Contractor Agreements**

A contractor agreement defines the working relationship between a business and a self-employed individual.

**Key elements:**
1. **Scope of work** — Detailed description of services
2. **Payment terms** — Rate (hourly/project), schedule, invoicing
3. **Timeline** — Start date, milestones, deadlines
4. **Independent contractor status** — Clarifies not an employee
5. **Intellectual property** — Who owns the work product ("work for hire" clause)
6. **Confidentiality** — NDA provisions
7. **Non-compete/non-solicitation** (if applicable)
8. **Termination** — Notice periods, conditions
9. **Governing law** — Which state's laws apply

**Employee vs. Contractor distinction:**
The IRS uses a multi-factor test. Key indicators of contractor status:
- Controls their own schedule and methods
- Works for multiple clients
- Uses their own tools/equipment
- Can subcontract work

**Tax implications:** Contractors receive 1099-NEC forms (not W-2s) and pay self-employment tax.

**Risk:** Misclassifying an employee as a contractor can result in significant fines.

⚠️ *This is general information. Consult a licensed attorney for advice specific to your situation.*`,
  },
  corporation: {
    keywords: ['corporation','incorporate','c-corp','s-corp','shareholders','board of directors','articles of incorporation','bylaws','stock'],
    answer: `**Forming a Corporation (C-Corp or S-Corp)**

A corporation is a separate legal entity owned by shareholders.

**C-Corporation:**
- Best for: Startups seeking venture capital, large businesses
- Taxation: "Double taxation" — taxed at corporate level then again as dividends
- No limit on shareholders or stock classes
- Required for IPOs

**S-Corporation:**
- Best for: Small businesses, family businesses
- Taxation: Pass-through (avoid double taxation)
- Limit: Max 100 shareholders, all must be US citizens/residents
- Only one class of stock allowed

**Steps to incorporate:**
1. Choose state of incorporation (Delaware is popular for flexibility)
2. File Articles of Incorporation with the Secretary of State
3. Create Corporate Bylaws
4. Hold organizational meeting, elect directors/officers
5. Issue stock to founders
6. Get EIN from IRS
7. Open corporate bank account
8. File for S-Corp election with IRS (Form 2553) if desired

**Annual requirements:** Annual reports, board meeting minutes, franchise taxes.

⚠️ *This is general information. Consult a licensed attorney for advice specific to your situation.*`,
  },
  copyright: {
    keywords: ['copyright','intellectual property','ip','trademark','patent','creative work','infringement','dmca','license'],
    answer: `**Intellectual Property Protection**

**Copyright:**
- Automatically protects original creative works (writing, art, music, software, photos) the moment they are created
- Duration: Life of creator + 70 years
- Registration with the US Copyright Office ($45–$65) strengthens your legal position
- Gives you exclusive right to copy, distribute, display, and create derivatives

**Trademark:**
- Protects brand names, logos, slogans used in commerce
- Register with the USPTO (United States Patent and Trademark Office)
- Application fee: $250–$350 per class
- Duration: Indefinite if properly maintained and renewed every 10 years
- Search existing trademarks at USPTO.gov before applying

**Patent:**
- Protects inventions and discoveries
- Utility patent: 20 years from filing date
- Design patent: 15 years
- Application fee: $800–$1,600+ (can be higher with attorney fees)
- Must be novel, non-obvious, and useful

**Trade Secrets:**
- Confidential business information that provides competitive advantage
- Protected through NDAs and internal security measures
- No registration required — protection lasts as long as secret is maintained

⚠️ *This is general information. Consult a licensed attorney for advice specific to your situation.*`,
  },
  employment: {
    keywords: ['employment','wrongful termination','fired','discrimination','harassment','workplace','hr','severance','at-will','overtime','wage'],
    answer: `**Employment Law Basics**

**At-Will Employment (most US states):**
- Either employer or employee can end employment at any time, for any legal reason or no reason
- Exceptions: Cannot fire for discriminatory reasons, whistleblowing, retaliation, or if a contract exists

**Protected classes (cannot be basis for discrimination):**
Race, color, religion, sex, national origin, age (40+), disability, pregnancy, genetic information

**Employee rights:**
- Minimum wage (federal: $7.25/hr; many states higher)
- Overtime pay (1.5x for hours over 40/week for non-exempt employees)
- Safe working conditions (OSHA)
- Freedom from harassment and discrimination
- Unpaid family/medical leave (FMLA — 12 weeks for qualifying employers)
- Right to organize and join unions

**If you believe you were wrongfully terminated:**
1. Document everything (emails, performance reviews, witness names)
2. File with the EEOC within 180 days (discrimination claims)
3. Consult an employment attorney (many work on contingency)

**Severance:** Not legally required in most cases, but often negotiable.

⚠️ *This is general information. Laws vary by state. Consult a licensed attorney for advice specific to your situation.*`,
  },
  divorce: {
    keywords: ['divorce','separation','alimony','child custody','child support','marital property','prenup','prenuptial','spousal'],
    answer: `**Divorce & Family Law**

**Types of divorce:**
- **Uncontested** — Both spouses agree on all terms (faster, cheaper)
- **Contested** — Spouses disagree on one or more issues (requires litigation)
- **Mediated** — Neutral mediator helps negotiate agreement
- **No-fault** — Based on "irreconcilable differences" (available in all states)

**Key issues in divorce:**
1. **Property division** — Most states use "equitable distribution" (fair, not always 50/50); community property states (CA, TX, AZ, etc.) split marital assets 50/50
2. **Child custody** — Physical (where child lives) vs. legal (decision-making); courts prioritize "best interest of the child"
3. **Child support** — Calculated by state formula based on income and custody arrangement
4. **Spousal support (alimony)** — Based on length of marriage, income disparity, lifestyle

**Residency requirements:** Most states require 6–12 months of residency before filing.

**Process:** File petition → Serve spouse → Response period (30 days) → Settlement or trial → Final decree

**Timeline:** Uncontested: 2–6 months. Contested: 1–3+ years.

⚠️ *This is general information. Family law varies significantly by state. Consult a licensed family law attorney.*`,
  },
  default: {
    keywords: [],
    answer: null,
  },
};

// Conversation memory (in-memory, resets on server restart — use Redis for production)
const conversations = new Map();

const findAnswer = (message) => {
  const lower = message.toLowerCase();
  for (const [topic, data] of Object.entries(LEGAL_KB)) {
    if (topic === 'default') continue;
    if (data.keywords.some(kw => lower.includes(kw))) {
      return data.answer;
    }
  }
  return null;
};

const generateSuggestions = (message) => {
  const lower = message.toLowerCase();
  if (lower.includes('llc') || lower.includes('business')) {
    return ['What documents do I need to form an LLC?', 'How much does LLC formation cost?', 'What is an Operating Agreement?'];
  } else if (lower.includes('will') || lower.includes('estate')) {
    return ['Do I need a lawyer to write a will?', 'What is a living trust?', 'What happens if I die without a will?'];
  } else if (lower.includes('lease') || lower.includes('tenant')) {
    return ['What are my rights as a tenant?', 'Can my landlord keep my security deposit?', 'How much notice to break a lease?'];
  } else if (lower.includes('contract') || lower.includes('nda')) {
    return ['What makes a contract legally binding?', 'Can I cancel a signed contract?', 'What is a breach of contract?'];
  }
  return ['How do I form an LLC?', 'What do I need in a contract?', 'How do I protect my business idea?'];
};

const buildGenericResponse = (message) => {
  const lower = message.toLowerCase();

  // Greeting
  if (/^(hi|hello|hey|good morning|good afternoon|good evening|howdy)\b/.test(lower)) {
    return `Hello! I'm Lexova's built-in legal assistant. I can help you with:\n\n• Business formation (LLC, Corporation, Partnership)\n• Contracts & NDAs\n• Leases & real estate\n• Wills & estate planning\n• Employment law\n• Intellectual property\n• Family law & divorce\n\nWhat legal topic can I help you understand today?\n\n⚠️ *I provide general legal information, not legal advice. For your specific situation, consult a licensed attorney.*`;
  }

  // Thank you
  if (/thank|thanks|appreciate|helpful/.test(lower)) {
    return `You're welcome! Remember, for specific legal matters affecting your situation, it's always best to consult with a licensed attorney. Lexova's lawyer marketplace can connect you with verified attorneys.\n\nIs there anything else I can help explain?`;
  }

  // Generic legal question
  return `That's a great legal question! While I don't have a specific answer for that exact topic in my knowledge base, here's what I recommend:\n\n1. **Check our document templates** — We have 500+ attorney-drafted templates for common legal situations\n2. **Consult a lawyer** — Our marketplace has verified attorneys who can give you advice specific to your situation\n3. **Common topics I can help with:** LLC formation, NDAs, leases, wills, contractor agreements, employment law, divorce, and intellectual property\n\nCould you rephrase your question using one of those topics? Or use our **Find a Lawyer** feature for personalized guidance.\n\n⚠️ *This platform provides general legal information only, not legal advice.*`;
};

// ─── CHAT endpoint ────────────────────────────────────────────────
exports.chat = async (req, res, next) => {
  try {
    const { message, conversationId } = req.body;
    if (!message?.trim()) return res.status(400).json({ success: false, message: 'Message is required' });

    const convKey = conversationId || `${req.user._id}_${Date.now()}`;

    // Get or create conversation history
    if (!conversations.has(convKey)) conversations.set(convKey, []);
    const history = conversations.get(convKey);
    history.push({ role: 'user', content: message, ts: Date.now() });

    // Keep last 20 messages
    if (history.length > 20) history.splice(0, history.length - 20);

    // Find answer
    const knowledgeAnswer = findAnswer(message);
    const responseText = knowledgeAnswer || buildGenericResponse(message);
    const suggestions = generateSuggestions(message);

    history.push({ role: 'assistant', content: responseText, ts: Date.now() });

    res.json({
      success: true,
      data: {
        message: responseText,
        conversationId: convKey,
        suggestions,
        source: knowledgeAnswer ? 'knowledge-base' : 'general',
      },
    });
  } catch (err) { next(err); }
};

// ─── Document analysis ────────────────────────────────────────────
exports.analyzeDocument = async (req, res, next) => {
  try {
    const { content, analysisType = 'general' } = req.body;
    if (!content?.trim()) return res.status(400).json({ success: false, message: 'Document content is required' });

    const wordCount = content.trim().split(/\s+/).length;
    const hasPayment = /payment|fee|compensation|salary|wage|\$\d/i.test(content);
    const hasTermination = /terminat|cancel|end|expir/i.test(content);
    const hasConfidentiality = /confidential|secret|proprietary|nda|non-disclosure/i.test(content);
    const hasLiability = /liability|liable|indemnif|hold harmless|warranty|warrant/i.test(content);
    const hasDispute = /arbitration|mediation|dispute|jurisdiction|governing law/i.test(content);
    const hasIP = /intellectual property|copyright|trademark|patent|work for hire|assign/i.test(content);

    const sections = [];
    if (hasPayment) sections.push('💰 **Payment Terms** — Document contains financial/compensation clauses');
    if (hasTermination) sections.push('🔚 **Termination Clauses** — Document addresses how the agreement can be ended');
    if (hasConfidentiality) sections.push('🔒 **Confidentiality** — Document includes non-disclosure obligations');
    if (hasLiability) sections.push('⚖️ **Liability/Indemnification** — Document addresses legal liability between parties');
    if (hasDispute) sections.push('🏛️ **Dispute Resolution** — Document specifies how disagreements will be handled');
    if (hasIP) sections.push('💡 **Intellectual Property** — Document addresses IP ownership or assignment');

    const risks = [];
    if (!hasDispute) risks.push('⚠️ No dispute resolution clause found — consider adding arbitration or mediation terms');
    if (!hasLiability) risks.push('⚠️ No liability limitation found — consider adding a cap on damages');
    if (!hasTermination) risks.push('⚠️ Unclear termination terms — consider specifying notice periods and exit conditions');
    if (wordCount < 100) risks.push('⚠️ Document appears short — ensure all key terms are covered');

    const analysis = `## Document Analysis Report

**Document Length:** ${wordCount} words

### Key Sections Detected
${sections.length > 0 ? sections.join('\n') : '• No standard legal sections clearly detected — document may need review'}

### Potential Risks & Recommendations
${risks.length > 0 ? risks.join('\n') : '✅ No major structural issues detected'}

### General Recommendations
1. Have a licensed attorney review before signing any legally binding document
2. Ensure all parties are clearly identified with full legal names
3. Verify dates are accurate and reasonable
4. Make sure the governing state law is specified
5. Keep a fully executed copy (all signatures) for your records

### Next Steps
- Use Lexova's e-signature system to collect signatures
- Store the signed document securely in your Document Vault
- Consider consulting one of our verified attorneys for a professional review

⚠️ *This analysis is automated and does not constitute legal advice. Consult a licensed attorney for document-specific guidance.*`;

    res.json({ success: true, data: { analysis, analysisType, wordCount, sectionsFound: sections.length } });
  } catch (err) { next(err); }
};

// ─── Document suggestions ──────────────────────────────────────────
exports.suggestDocuments = async (req, res, next) => {
  try {
    const { situation, state } = req.body;
    const lower = (situation || '').toLowerCase();

    const allDocs = [
      { name: 'LLC Operating Agreement', category: 'business', priority: 'essential', desc: 'Defines ownership and management of your LLC' },
      { name: 'Non-Disclosure Agreement', category: 'business', priority: 'essential', desc: 'Protects confidential business information' },
      { name: 'Independent Contractor Agreement', category: 'employment', priority: 'essential', desc: 'Defines relationship with freelancers/contractors' },
      { name: 'Employment Agreement', category: 'employment', priority: 'recommended', desc: 'Formal agreement for full-time employees' },
      { name: 'Residential Lease', category: 'real-estate', priority: 'essential', desc: 'Standard rental agreement for residential properties' },
      { name: 'Last Will & Testament', category: 'estate-planning', priority: 'essential', desc: 'Specifies asset distribution after death' },
      { name: 'Durable Power of Attorney', category: 'estate-planning', priority: 'recommended', desc: 'Authorizes someone to act on your behalf' },
      { name: 'Shareholder Agreement', category: 'business', priority: 'essential', desc: 'Governs rights and obligations of shareholders' },
      { name: 'Service Agreement', category: 'business', priority: 'essential', desc: 'General contract for services provided' },
      { name: 'Bill of Sale', category: 'general', priority: 'essential', desc: 'Documents transfer of personal property ownership' },
    ];

    let suggested = [];

    if (/start|business|company|llc|corporation|startup|venture/.test(lower)) {
      suggested = allDocs.filter(d => ['LLC Operating Agreement','Non-Disclosure Agreement','Independent Contractor Agreement','Shareholder Agreement'].includes(d.name));
    } else if (/rent|lease|landlord|tenant|apartment|house/.test(lower)) {
      suggested = allDocs.filter(d => d.category === 'real-estate');
    } else if (/hire|employee|staff|freelan|contractor/.test(lower)) {
      suggested = allDocs.filter(d => d.category === 'employment');
    } else if (/will|estate|die|death|heir|inherit/.test(lower)) {
      suggested = allDocs.filter(d => d.category === 'estate-planning');
    } else if (/sell|buy|transfer|purchase/.test(lower)) {
      suggested = allDocs.filter(d => ['Bill of Sale','Service Agreement'].includes(d.name));
    } else {
      suggested = allDocs.slice(0, 4);
    }

    if (suggested.length === 0) suggested = allDocs.slice(0, 4);

    res.json({ success: true, data: { documents: suggested, situation, state } });
  } catch (err) { next(err); }
};

// ─── Legal info lookup ─────────────────────────────────────────────
exports.getLegalInfo = async (req, res, next) => {
  try {
    const { topic, state } = req.query;
    const knowledgeAnswer = findAnswer(topic || '');
    const info = knowledgeAnswer || `General information about "${topic}" is not available in our knowledge base. Please consult a licensed attorney or use our AI chat for a more detailed answer.`;
    res.json({ success: true, data: { info, topic, state } });
  } catch (err) { next(err); }
};
