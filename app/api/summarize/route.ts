import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { history } = await req.json();

    const response = await anthropic.messages.create({
      model: "claude-opus-4-5-20251101",
      max_tokens: 2000,
      system: `너는 학습 분석가야. 제공된 대화 내역에서 학습자가 복습하면 좋을 핵심 문장 10개를 선정해줘. 
      결과는 반드시 다음과 같은 JSON 형식으로만 응답해줘: 
      { "summary": [ {"original": "원문", "corrected": "교정문", "explanation": "설명"} ] }`,
      messages: [{ role: "user", content: `다음 대화를 분석해줘: ${JSON.stringify(history)}` }],
    });

    const content = response.content[0];
    if (content.type !== 'text') throw new Error('AI가 텍스트 응답을 주지 않았습니다.');

// 💡 핵심: AI 응답에서 JSON만 추출하는 로직 추가
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('응답에서 JSON 데이터를 찾을 수 없습니다.');
    
    const result = JSON.parse(jsonMatch[0]);
    return NextResponse.json(result);

  } catch (error: any) {
    console.error("요약 API 상세 에러:", error); // 서버 터미널에 상세 에러 출력
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}