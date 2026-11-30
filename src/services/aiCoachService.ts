/**
 * Сервісний шар ШІ-тренера.
 *
 * Безпека:
 *  - У застосунку НЕМАЄ API-ключів LLM. Запити йдуть на власний бекенд-проксі
 *    (наприклад, Supabase Edge Function / Cloudflare Worker), який зберігає ключ
 *    у серверних секретах, перевіряє ліміти та фільтрує відповіді.
 *  - URL проксі береться з EXPO_PUBLIC_AI_PROXY_URL (.env). Це публічна адреса,
 *    не секрет. Дозволено лише HTTPS.
 *  - Текст користувача передається як окреме поле JSON (дані), а не вклеюється
 *    в системний промпт — це ускладнює prompt-injection. Системний промпт живе
 *    лише на сервері.
 *  - Відповідь валідується Zod; таймаут 20 с.
 *  - Без налаштованого проксі працює офлайн-режим із локальними відповідями.
 */
import { aiReplySchema, sanitizeChatInput } from '../security/validation';
import type { ChatMessage, HealthIssue, Language, UserProfile } from '../types';

const PROXY_URL = process.env.EXPO_PUBLIC_AI_PROXY_URL ?? '';
const TIMEOUT_MS = 20_000;
const HISTORY_LIMIT = 6;

export interface CoachContext {
  level: UserProfile['level'];
  goal: UserProfile['goal'];
  healthIssues: HealthIssue[];
  language: Language;
}

export interface CoachReply {
  text: string;
  source: 'remote' | 'offline';
}

function isSecureUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isRemoteConfigured(): boolean {
  return PROXY_URL.length > 0 && isSecureUrl(PROXY_URL);
}

export async function askCoach(
  message: string,
  history: ChatMessage[],
  context: CoachContext,
): Promise<CoachReply> {
  const clean = sanitizeChatInput(message);
  if (!isRemoteConfigured()) {
    return { text: offlineReply(clean, context), source: 'offline' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        message: clean,
        // Лише агреговані поля, без імені, віку та ваги.
        context,
        history: history.slice(-HISTORY_LIMIT).map((m) => ({ role: m.role, text: sanitizeChatInput(m.text) })),
      }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = aiReplySchema.safeParse(await res.json());
    if (!parsed.success) throw new Error('Invalid reply');
    return { text: parsed.data.reply, source: 'remote' };
  } finally {
    clearTimeout(timer);
  }
}

/* ------------------------------------------------------------------ */
/*  Офлайн-відповіді (працюють без мережі та без ключів)              */
/* ------------------------------------------------------------------ */

const T = {
  uk: {
    goal: {
      lose_weight: 'Для схуднення тримайте помірний дефіцит калорій (~15%), білок 2 г/кг і 8–10 тис. кроків на день.',
      maintain: 'Для підтримки форми тренуйтеся 3 рази на тиждень і тримайте калорійність на рівні витрат.',
      gain_muscle: 'Для набору маси потрібен невеликий профіцит (~10%), білок 1.8 г/кг і поступове зростання робочих ваг.',
    },
    level: {
      beginner: 'Як початківцю, вам важливо спершу відточити техніку з легкою вагою: 2–3 повтори «в запасі» в кожному підході.',
      intermediate: 'На вашому рівні додавайте вагу або повтори щотижня (подвійна прогресія).',
      advanced: 'На вашому рівні корисна періодизація: чергуйте важкі (6–8) і легші (12–15) тижні.',
    },
    health: {
      lower_back: 'Через поперек уникайте осьового навантаження та округлення спини — ми вже замінили ризиковані вправи.',
      knees: 'Через коліна працюйте в комфортній амплітуді, без різких поштовхів і розгинання ніг з великою вагою.',
      shoulders: 'Через плечі не опускайте гриф нижче комфортної точки та уникайте жимів з-за голови.',
      hypertension: 'При гіпертонії не затримуйте дихання (видих на зусиллі), уникайте максимальних ваг і контролюйте тиск.',
      scoliosis: 'При сколіозі уникайте важких вправ з осьовим навантаженням; корисні тренажери з опорою для спини.',
    },
    topics: {
      technique: 'Щодо техніки: натисніть «?» біля вправи — там анімація та ключові моменти. Повільний негативний рух (2–3 с) і контроль амплітуди важливіші за вагу.',
      nutrition: 'Щодо харчування: орієнтуйтеся на КБЖВ з головного екрана, розподіліть білок на 3–4 прийоми їжі по 25–40 г.',
      recovery: 'Для відновлення: сон 7–9 годин, 48 годин між тренуваннями однієї групи м’язів і достатньо води.',
      pain: 'Гострий біль — сигнал зупинитися. Якщо біль не минає за кілька днів, зверніться до лікаря.',
    },
    fallback: 'Ось що я раджу з урахуванням вашого профілю:',
  },
  en: {
    goal: {
      lose_weight: 'For fat loss keep a moderate calorie deficit (~15%), protein at 2 g/kg and 8–10k steps a day.',
      maintain: 'To stay in shape train 3 times a week and eat at maintenance calories.',
      gain_muscle: 'To build muscle use a small surplus (~10%), protein 1.8 g/kg and gradually increase working weights.',
    },
    level: {
      beginner: 'As a beginner, master technique with light weights first, leaving 2–3 reps in reserve.',
      intermediate: 'At your level add weight or reps every week (double progression).',
      advanced: 'At your level use periodization: alternate heavy (6–8) and lighter (12–15) weeks.',
    },
    health: {
      lower_back: 'Because of your lower back avoid axial loading and spinal rounding — risky exercises are already replaced.',
      knees: 'Because of your knees work in a pain-free range, no bouncing and no heavy leg extensions.',
      shoulders: 'Because of your shoulders keep the bar above the painful range and avoid behind-the-neck presses.',
      hypertension: 'With hypertension don’t hold your breath (exhale on effort), avoid max weights and monitor blood pressure.',
      scoliosis: 'With scoliosis avoid heavy axially loaded lifts; supported machines are a good choice.',
    },
    topics: {
      technique: 'On technique: tap “?” next to an exercise for the animation and key cues. A slow 2–3 s lowering phase matters more than the load.',
      nutrition: 'On nutrition: follow the macros on the home screen and split protein into 3–4 meals of 25–40 g.',
      recovery: 'For recovery: 7–9 h of sleep, 48 h between sessions for the same muscle group and enough water.',
      pain: 'Sharp pain is a signal to stop. If it persists for several days, see a doctor.',
    },
    fallback: 'Here is my advice based on your profile:',
  },
} as const;

const TOPIC_KEYWORDS: Record<keyof (typeof T)['uk']['topics'], RegExp> = {
  technique: /технік|як (правильно|виконувати)|форма|technique|form|how to/i,
  nutrition: /їж|харч|калор|білк|протеїн|дієт|food|eat|diet|calor|protein|nutrition/i,
  recovery: /віднов|сон|відпоч|втом|recover|sleep|rest|tired/i,
  pain: /біль|болить|травм|pain|hurt|injur/i,
};

function offlineReply(message: string, ctx: CoachContext): string {
  const t = T[ctx.language];
  const parts: string[] = [];
  (Object.keys(TOPIC_KEYWORDS) as (keyof typeof TOPIC_KEYWORDS)[]).forEach((topic) => {
    if (TOPIC_KEYWORDS[topic].test(message)) parts.push(t.topics[topic]);
  });
  if (parts.length === 0) parts.push(t.fallback, t.goal[ctx.goal]);
  parts.push(t.level[ctx.level]);
  ctx.healthIssues.slice(0, 2).forEach((h) => parts.push(t.health[h]));
  return parts.join('\n\n');
}
