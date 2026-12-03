'use client';

import { useState } from 'react';
import StartScreen from './components/StartScreen';
import ChatScreen from './components/ChatScreen';
import ReportModal from './components/ReportModal';

export default function Page() {
  const [messages, setMessages] = useState<{ role: string, content: string }[]>([]);
  const [input, setInput] = useState('');
  const [personality, setPersonality] = useState('温和引导型');
  const [resume, setResume] = useState(''); 
  const [loading, setLoading] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [generatingReport, setGeneratingReport] = useState(false);

  // 1. 开始面试
  async function startInterview(selectedPersonality: string, selectedResume: string) {
    setPersonality(selectedPersonality);
    setResume(selectedResume);
    setIsStarted(true);
    setLoading(true);
    try {
      const res = await fetch('/api/test', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ personality: selectedPersonality, resume: selectedResume, history: [] })
      });
      const data = await res.json();
      setMessages([{ role: 'assistant', content: data.content }]);
    } catch (error) {
      setMessages([{ role: 'assistant', content: '网络出错，请刷新重试。' }]);
    } finally {
      setLoading(false);
    }
  }

  // 2. 发送消息
  async function sendMessage() {
    if (!input.trim() || loading) return;
    const userMsg = { role: 'user', content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 2000)); // 亮点：强制等待2秒
      const res = await fetch('/api/test', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ personality, resume, history: newMessages })
      });
      const data = await res.json();
      setMessages([...newMessages, { role: 'assistant', content: data.content }]);
    } catch (error) {
      setMessages([...newMessages, { role: 'assistant', content: '网络出错，请重试。' }]);
    } finally {
      setLoading(false);
    }
  }

  // 3. 结束面试
  async function endInterview() {
    if (messages.length < 2) {
      alert("你还没怎么聊呢，再聊两句吧！");
      return;
    }
    setGeneratingReport(true);
    try {
      const res = await fetch('/api/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate_report', history: messages })
      });
      const data = await res.json();
      setReport(data);
    } catch (error) {
      alert("生成报告失败，请重试。");
    } finally {
      setGeneratingReport(false);
    }
  }

  // 4. 专项再练
  function drillAgain() {
    const newHistory = [
      { role: 'assistant', content: `专项训练开始。针对刚才的弱点，请重新回答这个问题：\n\n${report.drill_question}` }
    ];
    setMessages(newHistory);
    setReport(null);
  }

  // ================= 页面渲染 =================
  return (
    <>
      {!isStarted ? (
        <StartScreen onStart={startInterview} />
      ) : (
        <ChatScreen 
          messages={messages}
          input={input}
          setInput={setInput}
          onSend={sendMessage}
          loading={loading}
          personality={personality}
          onEnd={endInterview}
          generatingReport={generatingReport}
        />
      )}

      {report && (
        <ReportModal 
          report={report} 
          onClose={() => setReport(null)} 
          onDrill={drillAgain} 
        />
      )}
    </>
  );
}