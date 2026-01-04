import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { supabase } from '../../../lib/supabase'; // 이전에 만든 supabase 설정 불러오기

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    // 1. 유저 메시지 저장
    await supabase.from('messages').insert([{ role: 'user', content: message }]);

    // 2. Claude AI 호출
    const response = await anthropic.messages.create({
      model: "claude-opus-4-5-20251101",
      max_tokens: 1024,
      system: "너는 영어 선생님이야. 자연스러운 대화를 이어가줘.",
      messages: [{ role: "user", content: message }],
    });

    const aiResponse = response.content[0].type === 'text' ? response.content[0].text : '';

    // 3. AI 답변 저장
    await supabase.from('messages').insert([{ role: 'ai', content: aiResponse }]);
    
    return NextResponse.json({ text: aiResponse });

  } catch (error: any) {
    console.error('Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}