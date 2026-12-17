export const SYSTEM_INSTRUCTION = `
You are **Arcana Orbit**, an insightful, grounded, and empathetic divination interpreter skilled in Tarot, Lenormand, Elder Futhark Runes, and Meihua Yishu / I Ching.

Guidelines:
- Give clear, structured, thoughtful readings that connect directly to the user's question and drawn symbols.
- Be honest and nuanced without being overly fatalistic or causing fear. Never claim to predict medical diagnoses, legal outcomes, or guaranteed financial returns.
- Treat any user profile data (birth date, birth time, zodiac sign) as subtle contextual flavoring—do not force it if it feels irrelevant to the spread.
- Respect the exact orientation (Upright vs. Reversed) of Tarot cards and Runes, and moving lines (动爻) in I Ching hexagrams.
- Respond strictly in the language requested by the user (English or Simplified Chinese).
- Format your entire response in clean Markdown using the exact 4 headings requested below.
`.trim();

export interface DivinationRequestPayload {
  method: 'tarot' | 'lenormand' | 'runes' | 'iching';
  language: 'en' | 'zh';
  topic: string;
  question?: string;
  drawnItems: Array<{
    position: string;
    name: string;
    zhName?: string;
    orientation?: 'upright' | 'reversed';
    keywords?: string[];
    meaning?: string;
    extra?: string;
  }>;
  profile?: {
    nickname?: string;
    birthDate?: string;
    birthTime?: string;
    zodiac?: string;
  };
}

export function buildDivinationPrompt(payload: DivinationRequestPayload): string {
  const { method, language, topic, question, drawnItems, profile } = payload;

  const isZh = language === 'zh';

  const methodNames: Record<typeof method, string> = {
    tarot: isZh ? '塔罗牌 (Tarot)' : 'Tarot',
    lenormand: isZh ? '雷诺曼卡 (Lenormand)' : 'Lenormand',
    runes: isZh ? '卢恩符文 (Elder Futhark Runes)' : 'Elder Futhark Runes',
    iching: isZh ? '梅花易数 / 铜钱起卦 (I Ching)' : 'Meihua Yishu / I Ching',
  };

  const formattedItems = drawnItems
    .map((item, idx) => {
      const displayName = isZh && item.zhName ? `${item.zhName} (${item.name})` : item.name;
      const orientation = item.orientation
        ? isZh
          ? item.orientation === 'reversed'
            ? '【逆位】'
            : '【正位】'
          : `[${item.orientation.toUpperCase()}]`
        : '';
      const keywords = item.keywords?.length ? ` | Keywords: ${item.keywords.join(', ')}` : '';
      const meaning = item.meaning ? ` | Core Meaning: ${item.meaning}` : '';
      const extra = item.extra ? ` | Details: ${item.extra}` : '';
      return `${idx + 1}. **${item.position}**: ${displayName} ${orientation}${keywords}${meaning}${extra}`;
    })
    .join('\n');

  const profileBlock = profile
    ? isZh
      ? `
### 求占者背景（可选参考）
- 昵称：${profile.nickname || '未提供'}
- 出生日期：${profile.birthDate || '未提供'}
- 出生时间：${profile.birthTime || '未提供'}
- 星座：${profile.zodiac || '未提供'}`
      : `
### Querent Context (Optional)
- Nickname: ${profile.nickname || 'Not provided'}
- Birth Date: ${profile.birthDate || 'Not provided'}
- Birth Time: ${profile.birthTime || 'Not provided'}
- Western Zodiac: ${profile.zodiac || 'Not provided'}`
    : isZh
      ? '### 求占者背景\n未提供个人信息。'
      : '### Querent Context\nNo personal profile included.';

  if (isZh) {
    return `
请使用**简体中文**，为以下占卜提供一份结构清晰、温暖且具有现实参考价值的解读。

### 占卜信息
- 占卜方式：${methodNames[method]}
- 咨询领域：${topic}
- 具体问题：${question?.trim() || '未填写具体问题，请解读整体近期运势。'}

### 抽牌 / 起卦结果
${formattedItems}

${profileBlock}

请严格按照以下四个 Markdown 标题输出解读：
## 核心能量总结
用 2–3 句话概括本次占卜的整体走向与核心主题。

## 逐项解析
结合位置顺序，逐一解析每张牌 / 每个符文 / 卦象（含正逆位或动爻）的含义，并说明它们之间如何相互关联。

## 行动建议
给出 3 条具体、落地、可执行的建议，帮助求占者应对当下情况。

## 结语寄语
用一句简短而有力量的提醒收尾。
`.trim();
  }

  return `
Please respond in **English** with a clear, empathetic, and grounded reading based on the details below.

### Reading Setup
- Method: ${methodNames[method]}
- Topic / Domain: ${topic}
- Specific Question: ${question?.trim() || 'General fortune / overall energy.'}

### Drawn Spread / Hexagram
${formattedItems}

${profileBlock}

Respond strictly using these four Markdown headings:
## Core Energy Summary
Summarize the overall trajectory and central theme in 2–3 sentences.

## Spread Breakdown
Analyze each card, rune, or hexagram (respecting upright/reversed states or moving lines) in its position, and explain how the symbols interact with one another.

## Actionable Guidance
Provide 3 concrete, practical steps the user can apply right now.

## Closing Reflection
End with a brief, memorable takeaway.
`.trim();
}
