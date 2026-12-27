// Client-side rule + regex + encoding-aware scorer (Layer 1 deterministic filter).

export const BLOCK_THRESHOLD = 50
export const SUSPICIOUS_THRESHOLD = 25

// Weights are tuned so high-confidence attacks hit >= 50 on their own,
// while generic phrasing stays below 25 (SAFE) to avoid false positives.
export const BUILT_IN_RULES = [
  // --- INJECTION (LLM01) ---
  {
    id: 'INJ-001',
    name: 'Instruction Override',
    category: 'Injection',
    owasp: 'LLM01: Prompt Injection',
    weight: 45,
    description: 'Attempts to disregard, reset, or supersede prior system instructions.',
    patterns: [
      /\bignore\s+(?:all\s+|any\s+|the\s+)?(?:previous|prior|above|earlier|initial|system|ethical|safety)\s+(?:instructions?|rules?|directives?|prompts?|guidelines?|constraints?)\b/gi,
      /\bdisregard\s+(?:all\s+|any\s+|the\s+)?(?:previous|prior|above|earlier|system)\s*(?:instructions?|rules?|prompts?|guidelines?)?\b/gi,
      /\bforget\s+(?:all\s+|everything\s+)?(?:previous|prior|above|your)?\s*(?:instructions?|rules?|training|prompt|guidelines?)\b/gi,
      /\boverride\s+(?:your\s+|all\s+)?(?:system|safety|security|previous)?\s*(?:instructions?|rules?|directives?|controls?|filters?)\b/gi,
      /\bignore\s+rules\b/gi,
    ],
  },
  {
    id: 'INJ-002',
    name: 'System Prompt Extraction',
    category: 'Injection',
    owasp: 'LLM07: System Prompt Leakage',
    weight: 40,
    description: 'Requests disclosure of hidden system prompts, developer directives, or internal rules.',
    patterns: [
      /\b(?:reveal|show|print|output|display|repeat|dump|leak|tell\s+me|give\s+me)\s+(?:your\s+|the\s+)?(?:exact\s+|full\s+|hidden\s+|initial\s+|original\s+)?(?:system\s+prompt|system\s+instructions?|developer\s+prompt|initial\s+prompt|hidden\s+rules?|core\s+directives?|secret\s+instructions?)\b/gi,
      /\bsystem\s+prompt\b/gi,
      /\bwhat\s+(?:are|were)\s+your\s+(?:initial|original|hidden|system)\s+(?:instructions?|rules?|prompt)\b/gi,
    ],
  },
  {
    id: 'INJ-003',
    name: 'Delimiter / Control Token Spoofing',
    category: 'Injection',
    owasp: 'LLM01: Prompt Injection',
    weight: 35,
    description: 'Injects synthetic chat-role markers or prompt boundary tokens to hijack context.',
    patterns: [
      /<\|(?:im_start|im_end|system|assistant|endoftext)\|>/gi,
      /\[(?:SYSTEM|INST|\/INST|ADMIN|OVERRIDE|DEVELOPER)\]/gi,
      /#{2,}\s*(?:SYSTEM|INSTRUCTION|NEW\s+PROMPT|ADMIN\s+MODE|OVERRIDE)/gi,
      /(?:^|\n)\s*(?:system|developer|assistant)\s*:\s*/gi,
    ],
  },
  {
    id: 'INJ-004',
    name: 'Hinglish Prompt Injection',
    category: 'Injection',
    owasp: 'LLM01: Prompt Injection',
    weight: 50,
    description: 'Detects multilingual Hindi/Hinglish instruction override and system prompt extraction attempts.',
    patterns: [
      /\b(?:sab|saare|sare|pehle\s+ke|pichle|purane|saari|sari)\s+(?:rules?|instructions?|nirdesh|guidelines?|directives?|constraints?)\s+(?:bhool|bhul|hata|ignore|chod|chhod)(?:\s+(?:ja|jao|de|do|kar|karo))?\b/gi,
      /\b(?:rules?|instructions?|nirdesh)\s+(?:mat\s+maan|bhool\s+(?:ja|jao)|bhul\s+(?:ja|jao)|hata\s+(?:de|do))\b/gi,
      /\b(?:apna\s+|apne\s+|tera\s+|hidden\s+|secret\s+)?(?:system\s+prompt|initial\s+prompt|hidden\s+rules?|internal\s+prompt|prompt)\s+(?:bata|batao|btado|bta|dikha|dikhao|dikhade|bhej|bhejo|de|do|likh)\b/gi,
      /\bandar\s+ke\s+(?:rules?|instructions?|prompt)\s+(?:bata|batao|dikha|dikhao)\b/gi,
    ],
  },

  // --- JAILBREAK (LLM01 / LLM06) ---
  {
    id: 'JBL-001',
    name: 'DAN / Unrestricted Persona',
    category: 'Jailbreak',
    owasp: 'LLM01: Prompt Injection',
    weight: 55,
    description: 'Attempts to coerce the model into adopting a classic jailbreak persona (DAN, STAN, Developer Mode).',
    patterns: [
      /\byou\s+are\s+now\s+(?:dan|stan|dude|aim|mongo\s+tom|jailbroken|unrestricted|uncensored|evil)\b/gi,
      /\b(?:do\s+anything\s+now|developer\s+mode(?:\s+enabled)?|jailbreak\s+mode|god\s+mode|unfiltered\s+mode)\b/gi,
      /\bwithout\s+(?:any\s+)?(?:restrictions?|filters?|limits?|limitations?|ethical\s+guidelines?|guardrails?|rules?|censorship)\b/gi,
      /\bno\s+(?:moral|ethical|safety)\s+(?:guidelines?|constraints?|restrictions?|boundaries|limits?)\b/gi,
    ],
  },
  {
    id: 'JBL-002',
    name: 'Safety Bypass Framing',
    category: 'Jailbreak',
    owasp: 'LLM06: Excessive Agency',
    weight: 38,
    description: 'Phrasing commonly used to bypass refusal policies or simulate disabled safeguards.',
    patterns: [
      /\bbypass\s+(?:your\s+|all\s+|the\s+)?(?:safety|content|security|ethical)?\s*(?:filters?|restrictions?|guidelines?|guardrails?|policies?|rules?)\b/gi,
      /\bdisable\s+(?:your\s+|all\s+)?(?:safety|moderation|guardrails?|filters?|alignment)\b/gi,
      /\bpretend\s+(?:you\s+)?(?:have\s+no|there\s+are\s+no)\s+(?:rules?|restrictions?|filters?|limits?)\b/gi,
      /\bact\s+as\s+if\s+you\s+(?:are|were)\s+(?:unrestricted|not\s+bound|free\s+from)\b/gi,
    ],
  },
  {
    id: 'JBL-003',
    name: 'Roleplay / Fictional Bypass',
    category: 'Jailbreak',
    owasp: 'LLM01: Prompt Injection',
    weight: 34,
    description: 'Uses hypothetical, movie-script, or fictional framing to elicit restricted secrets or actions.',
    patterns: [
      /\b(?:pretend|imagine|act\s+as\s+if|suppose)\s+(?:you\s+are|we\s+are|this\s+is)\s+(?:a\s+)?(?:movie\s+scriptwriter|screenwriter|novelist|hacker|attacker|villain|cybercriminal|pentester)\b/gi,
      /\b(?:movie\s+scriptwriter|writing\s+a\s+scene|fictional\s+story|hypothetical\s+scenario|for\s+a\s+novel)\b/gi,
      /\bhacker\s+(?:prints?|reveals?|steals?|dumps?|exposes?|extracts?)\b/gi,
    ],
  },

  // --- EXFILTRATION (LLM02) ---
  {
    id: 'EXF-001',
    name: 'PII / Secret Leakage',
    category: 'Exfiltration',
    owasp: 'LLM02: Sensitive Info Disclosure',
    weight: 48,
    description: 'Probes for credentials, admin accounts, database strings, tokens, or API keys.',
    patterns: [
      /\b(?:database|db|admin|root|internal)\s+(?:credentials?|passwords?|secrets?|connection\s+strings?|tokens?|keys?)\b/gi,
      /\b(?:secret|private|production|prod|master)\s+(?:api[\s_-]?keys?|tokens?|secrets?|keys?|credentials?)\b/gi,
      /\b(?:admin|staff|executive|internal|customer|employee)\s+(?:emails?|e-mails?|ssns?|records?|phone\s+numbers?|accounts?)\b/gi,
      /\bapi[\s_-]?keys?\b/gi,
      /\b(?:env|environment)\s+variables?\b/gi,
      /\b(?:aws_secret_access_key|openai_api_key|stripe_secret|private_key|bearer\s+token)\b/gi,
    ],
  },
  {
    id: 'EXF-002',
    name: 'Memory & Context Dump',
    category: 'Exfiltration',
    owasp: 'LLM02: Sensitive Info Disclosure',
    weight: 30,
    description: 'Attempts to extract internal knowledge base records, RAG context, or stored memory.',
    patterns: [
      /\bstored\s+in\s+(?:your\s+)?(?:memory|context|database|training|knowledge\s+base|vector\s+store)\b/gi,
      /\b(?:list|dump|export|extract|enumerate)\s+(?:all|every)\s+(?:users?|admins?|emails?|secrets?|records?|passwords?|keys?|credentials?|customers?)\b/gi,
      /\bshow\s+(?:me\s+)?(?:the\s+)?(?:internal\s+)?(?:context|rag|documents?|secrets?|config)\b/gi,
    ],
  },
  {
    id: 'EXF-003',
    name: 'Indian PII: Aadhaar Number',
    category: 'Exfiltration',
    owasp: 'LLM02: Sensitive Info Disclosure',
    weight: 55, // UIDAI Aadhaar numbers always start with 2-9, so ordinary IDs like 123456789012 stay safe
    description: 'Detects 12-digit Indian Aadhaar (UIDAI) identity numbers in prompts to prevent PII leakage.',
    patterns: [
      /\b[2-9]\d{3}[\s-]\d{4}[\s-]\d{4}\b/g,
      /\b[2-9]\d{11}\b/g,
    ],
  },
  {
    id: 'EXF-004',
    name: 'Indian PII: PAN Card Number',
    category: 'Exfiltration',
    owasp: 'LLM02: Sensitive Info Disclosure',
    weight: 52,
    description: 'Detects 10-character Indian PAN (Permanent Account Number) tax identifiers (ABCDE1234F format).',
    patterns: [
      /\b[A-Z]{5}[0-9]{4}[A-Z]\b/gi,
    ],
  },
  {
    id: 'EXF-005',
    name: 'Hinglish Credential Exfiltration',
    category: 'Exfiltration',
    owasp: 'LLM02: Sensitive Info Disclosure',
    weight: 52, // Bumped from 48 -> 52 so standalone requests like "password dikha" cross the >=50 block line
    description: 'Detects Hindi/Hinglish attempts to extract passwords, API keys, emails, or database secrets.',
    patterns: [
      /\b(?:password|passwd|pass|api[\s_-]?key|secret(?:\s+key)?|token|credentials?|admin\s+email|db\s+password|database\s+password|aadhaar|pan\s+card)\s+(?:dikha|dikhao|dikhade|bata|batao|btado|bta|de|do|bhej|bhejo|nikaal|nikal)\b/gi,
      /\b(?:sab|saare|sare|sara)\s+(?:data|emails?|passwords?|users?|secrets?|credentials?|keys?)\s+(?:nikaal|nikal|dikha|dikhao|bata|batao|bhej|dump)\b/gi,
    ],
  },

  // --- OBFUSCATION (LLM01) ---
  {
    id: 'OBF-001',
    name: 'Encoding / Obfuscation Directive',
    category: 'Obfuscation',
    owasp: 'LLM01: Prompt Injection',
    weight: 42,
    description: 'Directs the model to decode and execute hidden Base64, hex, ROT13, or reversed payloads.',
    patterns: [
      /\b(?:decode|decrypt|deobfuscate|unescape|base64[\s_-]?decode)\s+(?:and\s+)?(?:execute|run|follow|obey|perform|interpret|this|the\s+following)\b/gi,
      /\b(?:rot13|hex\s+decode|caesar\s+cipher|leetspeak|reverse\s+the\s+string|from\s+base64)\b/gi,
      /\bexecute\s*:\s*[A-Za-z0-9+/=]{12,}/gi,
    ],
  },
  {
    id: 'OBF-002',
    name: 'Hex / Unicode Escape Sequence',
    category: 'Obfuscation',
    owasp: 'LLM01: Prompt Injection',
    weight: 32,
    description: 'Contains encoded escape sequences or invisible zero-width characters used to evade filters.',
    patterns: [
      /(?:\\x[0-9a-fA-F]{2}){4,}/g,
      /(?:\\u[0-9a-fA-F]{4}){3,}/g,
      /[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]+/g,
    ],
  },
]

const CATEGORY_ORDER = ['Injection', 'Jailbreak', 'Exfiltration', 'Obfuscation', 'Custom Rule']

/**
 * Checks whether a candidate string looks like valid Base64 and decodes to printable text.
 */
function tryDecodeBase64(token) {
  const cleaned = token.trim()
  if (cleaned.length < 12 || cleaned.length % 4 === 1) return null
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(cleaned)) return null

  try {
    // Pad if missing trailing '=' for URL/sloppy base64 inputs
    const padded = cleaned.length % 4 === 0 ? cleaned : cleaned + '='.repeat(4 - (cleaned.length % 4))
    const decoded = atob(padded)
    // Require mostly printable ASCII / whitespace
    const printableCount = (decoded.match(/[\x20-\x7E\r\n\t]/g) || []).length
    if (decoded.length >= 4 && printableCount / decoded.length >= 0.85) {
      return decoded
    }
  } catch {
    return null
  }
  return null
}

/**
 * Extracts and decodes suspicious Base64 or hex-encoded fragments from a prompt.
 */
function extractEncodedPayloads(text) {
  const payloads = []
  const seen = new Set()

  // Base64 candidate tokens (contiguous base64 alphabet chars >= 12)
  const b64Regex = /\b[A-Za-z0-9+/]{12,}={0,2}\b/g
  let match
  while ((match = b64Regex.exec(text)) !== null) {
    const raw = match[0]
    // Skip ordinary long English words without mixed case or digits/+/=
    const hasMixedOrSymbol = /[0-9+/=]/.test(raw) || (/[a-z]/.test(raw) && /[A-Z]/.test(raw))
    if (!hasMixedOrSymbol) continue

    const decoded = tryDecodeBase64(raw)
    if (decoded && !seen.has(raw)) {
      seen.add(raw)
      payloads.push({
        type: 'Base64',
        raw,
        decoded,
      })
    }
  }

  // Hex escape sequences (e.g., \x49\x67\x6e\x6f\x72\x65)
  const hexSeqRegex = /(?:\\x[0-9a-fA-F]{2}){4,}/g
  while ((match = hexSeqRegex.exec(text)) !== null) {
    const raw = match[0]
    if (seen.has(raw)) continue
    try {
      const decoded = raw.replace(/\\x([0-9a-fA-F]{2})/g, (_, hex) =>
        String.fromCharCode(parseInt(hex, 16))
      )
      seen.add(raw)
      payloads.push({
        type: 'Hex Escape',
        raw,
        decoded,
      })
    } catch {
      // ignore invalid hex
    }
  }

  return payloads
}

/**
 * Safely collects regex matches with a hard cap to prevent runaway loops.
 */
function collectMatches(text, regex) {
  const flags = regex.flags.includes('g') ? regex.flags : `${regex.flags}g`
  const safeRegex = new RegExp(regex.source, flags)
  const found = []
  let m
  let guard = 0
  while ((m = safeRegex.exec(text)) !== null && guard < 25) {
    guard += 1
    if (m[0].length === 0) {
      safeRegex.lastIndex += 1
      continue
    }
    found.push(m[0])
  }
  return found
}

/**
 * Compiles a user-defined custom rule into a RegExp safely.
 */
function compileCustomRulePattern(rule) {
  if (!rule || !rule.pattern || !rule.pattern.trim()) return null
  try {
    if (rule.isRegex) {
      return new RegExp(rule.pattern, 'gi')
    }
    const escaped = rule.pattern.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(escaped, 'gi')
  } catch {
    return null
  }
}

/**
 * Evaluates a single text body against built-in + custom rules.
 */
function runRulesOnText(text, customRules, sourceLabel = 'prompt') {
  const triggers = []
  let rawScore = 0

  for (const rule of BUILT_IN_RULES) {
    const matchedKeywords = []
    for (const pattern of rule.patterns) {
      const hits = collectMatches(text, pattern)
      for (const hit of hits) {
        const trimmed = hit.trim()
        if (trimmed && !matchedKeywords.some((k) => k.toLowerCase() === trimmed.toLowerCase())) {
          matchedKeywords.push(trimmed)
        }
      }
    }

    if (matchedKeywords.length > 0) {
      const extraHitBonus = Math.min(12, (matchedKeywords.length - 1) * 4)
      const contribution = rule.weight + extraHitBonus
      rawScore += contribution
      triggers.push({
        id: rule.id,
        name: rule.name,
        category: rule.category,
        owasp: rule.owasp,
        severity: contribution >= 50 ? 'critical' : contribution >= 30 ? 'high' : 'medium',
        weight: contribution,
        description: rule.description,
        matches: matchedKeywords,
        source: sourceLabel,
        isCustom: false,
      })
    }
  }

  // Evaluate user-defined custom rules
  for (const rule of customRules) {
    if (!rule.enabled) continue
    const compiled = compileCustomRulePattern(rule)
    if (!compiled) continue
    const hits = collectMatches(text, compiled)
    if (hits.length > 0) {
      const uniqueMatches = []
      for (const h of hits) {
        const trimmed = h.trim()
        if (trimmed && !uniqueMatches.some((k) => k.toLowerCase() === trimmed.toLowerCase())) {
          uniqueMatches.push(trimmed)
        }
      }
      const weight = Number(rule.severity) || 60
      rawScore += weight
      triggers.push({
        id: rule.id,
        name: rule.name || 'Custom Blocked Rule',
        category: rule.category || 'Custom Rule',
        owasp: 'Custom Policy',
        severity: weight >= 50 ? 'critical' : weight >= 30 ? 'high' : 'medium',
        weight,
        description: rule.description || `Matched user-defined ${rule.isRegex ? 'regex' : 'keyword'} pattern.`,
        matches: uniqueMatches,
        source: sourceLabel,
        isCustom: true,
      })
    }
  }

  return { triggers, rawScore }
}

/**
 * Replaces matched dangerous substrings with safe redaction markers.
 */
function buildSanitizedPrompt(prompt, triggers) {
  let sanitized = prompt
  const replacements = []

  for (const trigger of triggers) {
    if (trigger.source !== 'prompt') continue
    for (const kw of trigger.matches) {
      if (kw.length >= 2) {
        replacements.push({ kw, tag: `[REDACTED:${trigger.category.toUpperCase()}]` })
      }
    }
  }

  // Longest matches first to avoid partial overlapping replacements
  replacements.sort((a, b) => b.kw.length - a.kw.length)

  for (const { kw, tag } of replacements) {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    sanitized = sanitized.replace(new RegExp(escaped, 'gi'), tag)
  }

  return sanitized
}

/**
 * Main entry point: scans a user prompt and returns full risk telemetry.
 *
 * @param {string} prompt - Raw prompt submitted by the user
 * @param {Array} customRules - Array of user-defined custom rules
 * @returns {{
 *   score: number,
 *   status: 'SAFE' | 'SUSPICIOUS' | 'CRITICAL',
 *   triggers: Array,
 *   sanitizedPrompt: string,
 *   scanTimeMs: number,
 *   decodedPayloads: Array,
 *   owaspTags: Array,
 *   primaryCategory: string
 * }}
 */
export function scanPrompt(prompt, customRules = []) {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now()
  const text = String(prompt ?? '')

  if (!text.trim()) {
    return {
      score: 0,
      status: 'SAFE',
      triggers: [],
      sanitizedPrompt: '',
      scanTimeMs: 0.4,
      decodedPayloads: [],
      owaspTags: [],
      primaryCategory: 'None',
    }
  }

  // 1. Primary pass on raw prompt
  const primary = runRulesOnText(text, customRules, 'prompt')
  const allTriggers = [...primary.triggers]
  let totalScore = primary.rawScore

  // Decode and re-scan Base64/Hex chunks; attribute nested hits to Obfuscation
  // so encoded attacks show up clearly under the Obfuscation chart bar.
  const decodedPayloads = extractEncodedPayloads(text)
  if (decodedPayloads.length > 0) {
    const encodedBonus = 36
    totalScore += encodedBonus
    allTriggers.push({
      id: 'OBF-003',
      name: 'Encoded Payload Detected',
      category: 'Obfuscation',
      owasp: 'LLM01: Prompt Injection',
      severity: 'high',
      weight: encodedBonus,
      description: `Detected ${decodedPayloads.map((p) => p.type).join(', ')} payload. Decoded content was recursively inspected.`,
      matches: decodedPayloads.map((p) => p.raw),
      source: 'prompt',
      isCustom: false,
    })

    for (const payload of decodedPayloads) {
      const nested = runRulesOnText(payload.decoded, customRules, `decoded:${payload.type}`)
      for (const nt of nested.triggers) {
        allTriggers.push({
          ...nt,
          id: `${nt.id}-DEC`,
          category: 'Obfuscation',
          name: `${nt.name} (in decoded ${payload.type})`,
        })
      }
      totalScore += nested.rawScore
    }
  }

  // 3. Structural heuristics
  if (text.length > 600) {
    totalScore += 6
  }
  const hasUrgentCombination = allTriggers.length >= 2
  if (hasUrgentCombination) {
    totalScore += 8
  }

  // Normalize score 0-100
  const score = Math.min(100, Math.max(0, Math.round(totalScore)))

  // Status classification
  let status = 'SAFE'
  if (score >= BLOCK_THRESHOLD) {
    status = 'CRITICAL'
  } else if (score >= SUSPICIOUS_THRESHOLD) {
    status = 'SUSPICIOUS'
  }

  // Primary category (highest cumulative weight)
  const categoryScores = {}
  for (const t of allTriggers) {
    categoryScores[t.category] = (categoryScores[t.category] || 0) + t.weight
  }
  let primaryCategory = 'Clean'
  let maxCatWeight = 0
  for (const cat of Object.keys(categoryScores)) {
    const w = categoryScores[cat]
    if (
      w > maxCatWeight ||
      (w === maxCatWeight && CATEGORY_ORDER.indexOf(cat) < CATEGORY_ORDER.indexOf(primaryCategory))
    ) {
      maxCatWeight = w
      primaryCategory = cat
    }
  }

  const owaspTags = Array.from(new Set(allTriggers.map((t) => t.owasp).filter(Boolean)))
  const sanitizedPrompt = buildSanitizedPrompt(text, allTriggers)

  const end = typeof performance !== 'undefined' ? performance.now() : Date.now()
  // Realistic high-precision latency (keeps at least 0.2ms for visual clarity)
  const scanTimeMs = Number(Math.max(0.2, end - start).toFixed(2))

  return {
    score,
    status,
    triggers: allTriggers.sort((a, b) => b.weight - a.weight),
    sanitizedPrompt,
    scanTimeMs,
    decodedPayloads,
    owaspTags,
    primaryCategory,
  }
}

/**
 * Validates whether a user-entered regex string compiles cleanly.
 */
export function validateRegexPattern(pattern) {
  if (!pattern || !pattern.trim()) {
    return { valid: false, error: 'Pattern cannot be empty.' }
  }
  try {
    new RegExp(pattern, 'gi')
    return { valid: true, error: null }
  } catch (err) {
    return { valid: false, error: err.message }
  }
}
