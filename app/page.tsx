'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase'; // 1. 상단에 Supabase 불러오기

export default function Home() {
  // --- [State 관리] ---
  const [input, setInput] = useState('');// <any[]>([]) 삭제 -> '' 로 변경
  const [chat, setChat] = useState<{ role: string; text: string }[]>([]);
  const [summary, setSummary] = useState<any[]>([]); // 요약 데이터 저장
  const [isSummarizing, setIsSummarizing] = useState(false); // 로딩 상태

  // --- [함수 1: 메시지 전송] ---
  const sendMessage = async () => {
    if (!input) return;
    
    const newChat = [...chat, { role: 'user', text: input }];
    setChat(newChat);
    setInput('');

    const response = await fetch('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ message: input }),
    });
    const data = await response.json();

    setChat([...newChat, { role: 'ai', text: data.text }]);
  };

  // --- [함수 2: 수업 종료 및 요약] ---
  const handleSummarize = async () => {
    if (chat.length === 0) return alert("대화 내역이 없습니다.");
    setIsSummarizing(true);
    try {
      const res = await fetch('/api/summarize', {
        method: 'POST',
        body: JSON.stringify({ history: chat }),
      });
      const data = await res.json();
      setSummary(data.summary); 
    } catch (error) {
      console.error("요약 중 오류:", error);
    } finally {
      setIsSummarizing(false);
    }
  };

  // --- [함수 3: 기억 저장소에 개별 저장] ---
  const saveToNotes = async (item: { original: string; corrected: string; explanation: string }) => {
    try {
      const { error } = await supabase
        .from('study_notes')
        .insert([
          {
            original_text: item.original,
            corrected_text: item.corrected,
            explanation: item.explanation,
          }
        ]);

      if (error) throw error;
      alert("기억 저장소에 저장되었습니다! 💾");
    } catch (error: any) {
      alert("저장 실패: " + error.message);
    }
  };

  // --- [화면 그리기] ---
  return (
    <main style={{ padding: '20px', maxWidth: '600px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <h1 style={{ textAlign: 'center', color: '#2563eb' }}>🗣️ Echo English AI</h1>
      
      {/* 채팅창 */}
      <div style={{ border: '1px solid #ddd', height: '400px', overflowY: 'scroll', padding: '15px', marginBottom: '10px', borderRadius: '12px', backgroundColor: '#f9fafb' }}>
        {chat.map((msg, i) => (
          <div key={i} style={{ textAlign: msg.role === 'user' ? 'right' : 'left', margin: '15px 0' }}>
            <span style={{ 
              display: 'inline-block', 
              padding: '10px 15px', 
              borderRadius: '15px', 
              backgroundColor: msg.role === 'user' ? '#2563eb' : '#fff',
              color: msg.role === 'user' ? '#fff' : '#333',
              boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
            }}>
              {msg.text}
            </span>
          </div>
        ))}
      </div>

      {/* 입력창 */}
      <div style={{ display: 'flex', gap: '10px' }}>
        <input 
          value={input} 
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="영어로 말해보세요..."
          style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}
        />
        <button onClick={sendMessage} style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>전송</button>
      </div>

      {/* 수업 종료 버튼 */}
      <button 
        onClick={handleSummarize}
        disabled={isSummarizing}
        style={{ 
          marginTop: '20px', width: '100%', padding: '15px', 
          backgroundColor: '#059669', color: '#fff', border: 'none', 
          borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer' 
        }}
      >
        {isSummarizing ? "AI가 오늘 수업을 정리 중입니다..." : "🏁 수업 종료 및 핵심 문장 뽑기"}
      </button>

      {/* 요약 결과 리스트 */}
      {Array.isArray(summary) && summary.length > 0 && (
        <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#fff7ed', borderRadius: '16px', border: '2px solid #fed7aa' }}>
          <h2 style={{ color: '#9a3412', marginBottom: '15px' }}>🌟 오늘 배운 핵심 문장 10</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {summary.map((item, idx) => (
              <div key={idx} style={{ backgroundColor: '#fff', padding: '15px', borderRadius: '10px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <p style={{ fontSize: '14px', color: '#666', margin: '0 0 5px 0' }}>🤔 내 표현: {item.original}</p>
                <p style={{ fontWeight: 'bold', color: '#2563eb', margin: '0 0 5px 0' }}>✅ 추천: {item.corrected}</p>
                <p style={{ fontSize: '12px', color: '#999', margin: '0 0 10px 0' }}>💡 {item.explanation}</p>
                <button 
                  onClick={() => saveToNotes(item)}
                  style={{ fontSize: '12px', padding: '5px 10px', backgroundColor: '#dbeafe', color: '#1e40af', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                >
                  ⭐ 기억 저장소로 저장
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}