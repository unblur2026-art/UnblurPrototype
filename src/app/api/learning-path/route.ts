import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { topic, company, description, techStack, category } = await req.json();

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'OPENROUTER_API_KEY not set' }, { status: 500 });

    const prompt = `Create a detailed, structured learning path for someone who wants to master the technology behind this AI innovation.

Innovation: "${topic}"
Company: ${company || 'N/A'}
Category: ${category || 'AI'}
Description: ${description || ''}
Tech Stack: ${(techStack || []).join(', ') || 'General AI'}

Generate a practical, week-by-week learning path as JSON. Use this exact structure:
{
  "title": "Short title like 'Mastering Claude API' or 'Building with Gemini'",
  "subtitle": "One sentence: what you will be able to build after completing this path",
  "duration": "6 weeks",
  "level": "Beginner",
  "technologies": ["Python", "Anthropic SDK"],
  "phases": [
    {
      "week": 1,
      "title": "Phase title",
      "goal": "What you will achieve this week",
      "skills": ["Skill 1", "Skill 2", "Skill 3"],
      "project": "Mini-project: build something concrete this week",
      "resources": [
        { "type": "docs", "name": "Official documentation", "url": "https://docs.example.com" }
      ]
    }
  ],
  "outcome": "By the end of this path, you will be able to..."
}

Rules:
- 4 to 8 phases/weeks total
- Each phase must have 3-5 skills and 2-3 resources
- Resources should have real, working URLs where possible
- Projects should be hands-on and progressively harder
- Return ONLY valid JSON, no markdown code blocks, no explanation`;

    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://unblur.app',
        'X-Title': 'Unblur',
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 2500,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error('[Learning Path API] OpenRouter error:', res.status, err.slice(0, 400));
      throw new Error(`OpenRouter ${res.status}: ${err.slice(0, 200)}`);
    }

    const data = await res.json();
    console.log('[Learning Path API] Model used:', data.model);
    const content = data.choices?.[0]?.message?.content || '{}';

    let pathData: Record<string, unknown>;
    try {
      pathData = JSON.parse(content.replace(/```json\n?|\n?```/g, '').trim());
    } catch {
      throw new Error('AI returned invalid JSON for learning path');
    }

    return NextResponse.json(pathData);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[Learning Path API]', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
