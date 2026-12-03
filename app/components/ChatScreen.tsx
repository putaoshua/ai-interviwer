'use client';

interface Message {
  role: string;
  content: string;
}

interface Props {
  messages: Message[];
  input: string;
  setInput: (val: string) => void;
  onSend: () => void;
  loading: boolean;
  personality: string;
  onEnd: () => void;
  generatingReport: boolean;
}

// 核心：调用浏览器自带的文字转语音
const speakText = (text: string) => {
  // 如果浏览器不支持，直接退出
  if (!('speechSynthesis' in window)) {
    alert('您的浏览器不支持语音播报，请使用 Chrome 或 Edge 浏览器。');
    return;
  }

  // 先停止当前正在播放的声音，防止重叠
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'zh-CN'; // 设置为中文
  utterance.rate = 1.0;     // 语速（1.0为正常速度）
  utterance.pitch = 1.0;    // 音调

  window.speechSynthesis.speak(utterance);
};

export default function ChatScreen({ messages, input, setInput, onSend, loading, personality, onEnd, generatingReport }: Props) {
  return (
    <div className="flex flex-col h-screen bg-gray-100 font-sans">
      <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-xl">🤖</div>
          <div>
            <h2 className="font-bold text-gray-800">AI 面试官</h2>
            <p className="text-xs text-green-500 font-medium flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> {personality}
            </p >
          </div>
        </div>
        <button onClick={onEnd} disabled={generatingReport} className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm font-semibold hover:bg-red-100">
          {generatingReport ? '评估中...' : '结束面试'}
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">🤖</div>}
            <div className={`max-w-[75%] p-4 rounded-2xl shadow-sm text-sm leading-relaxed whitespace-pre-wrap ${
              msg.role === 'user' 
               ? 'bg-blue-600 text-white rounded-tr-sm' 
               : 'bg-white text-gray-800 rounded-tl-sm border border-gray-100'
            }`}>
              {msg.content}
  
             {/* 只有在 AI 说话时，才显示朗读按钮 */}
             {msg.role === 'assistant' && (
               <button 
                 onClick={() => speakText(msg.content)}
                 className="mt-2 text-blue-500 hover:text-blue-700 flex items-center gap-1 text-xs"
                 title="朗读这段话"
                >
                 🔊 朗读
                 </button>
               )}
              </div>
            {msg.role === 'user' && <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center ml-3 flex-shrink-0">👤</div>}
          </div>
        ))}
        
        {loading && (
          <div className="flex justify-start items-end gap-3">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">🤖</div>
            <div className="bg-white p-4 rounded-2xl rounded-tl-sm shadow-sm flex gap-1.5 items-center">
              <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white p-4 border-t border-gray-200">
        <div className="max-w-4xl mx-auto flex gap-3">
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSend()}
            placeholder="输入你的回答，按 Enter 发送..."
            className="flex-1 p-4 bg-gray-50 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm"
            disabled={loading}
          />
          <button onClick={onSend} disabled={loading || !input.trim()} className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-50">
            发送
          </button>
        </div>
      </footer>
    </div>
  );
}