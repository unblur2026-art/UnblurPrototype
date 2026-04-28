import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { paths } = await req.json();

    if (!paths || paths.length < 2) {
      return NextResponse.json({ error: 'Need at least 2 learning paths to generate a master path' }, { status: 400 });
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'OPENROUTER_API_KEY not set' }, { status: 500 });

    const pathSummaries = paths.map((p: { title?: string; technologies?: string[]; phases?: unknown[]; duration?: string; level?: string }) =>
      `• "${p.title}" (${p.duration || 'N/A'}, ${p.level || 'N/A'}) — Technologies: ${(p.technologies || []).join(', ')} — ${p.phases?.length || 0} phases`
    ).join('\n');

    const allTechnologies = [...new Set(paths.flatMap((p: { technologies?: string[] }) => p.technologies || []))];

    const prompt = `You are a curriculum designer. Combine these ${paths.length} learning paths into ONE unified Master Learning Path that builds a complete skill set.

Individual paths:
${pathSummaries}

Combined technologies: ${allTechnologies.join(', ')}

Create a Master Learning Path that:
1. Eliminates duplication (shared foundations taught once)
2. Orders topics logically (prerequisites come first)
3. Shows how the domains connect and complement each other
4. Results in a well-rounded AI practitioner

Return this exact JSON structure:
{
  "title": "Master Learning Path",
  "subtitle": "Your unified journey across all ${paths.length} domains",
  "totalWeeks": <number>,
  "technologies": ["all", "combined", "technologies"],
  "phases": [
    {
      "phase": 1,
      "title": "Phase title",
      "weeks": "1-2",
      "fromPaths": ["source path title 1"],
      "skills": ["Unified Skill 1", "Unified Skill 2", "Unified Skill 3"],
      "focus": "What this phase builds and why it matters here",
      "milestone": "What you can build/do after this phase"
    }
  ],
  "outcome": "Combined outcome — what kind of projects you can ship",
  "pathCount": ${paths.length}
}

Return ONLY valid JSON, no markdown, no explanation.`;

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
        temperature: 0.5,
        max_tokens: 2000,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error('[Master Path API] OpenRouter error:', res.status, err.slice(0, 400));
      throw new Error(`OpenRouter ${res.status}: ${err.slice(0, 200)}`);
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content || '{}';

    let masterData: Record<string, unknown>;
    try {
      masterData = JSON.parse(content.replace(/```json\n?|\n?```/g, '').trim());
    } catch {
      throw new Error('AI returned invalid JSON for master path');
    }

    return NextResponse.json(masterData);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[Master Path API]', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
