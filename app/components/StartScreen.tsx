'use client';

import { useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';

interface Props {
  onStart: (personality: string, resume: string) => void;
}



export default function StartScreen({ onStart }: Props) {
  const [personality, setPersonality] = useState('温和引导型');
  const [resume, setResume] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64Image = event.target?.result as string;
      try {
        const res = await fetch('/api/vision', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ base64Image })
        });
        const data = await res.json();
        if (data.text) setResume(data.text);
        else alert("未能识别出文字。");
      } catch (error) {
        alert("识别请求失败。");
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsDataURL(file);
  }

  //处理pdf上传
  async function handlePdfUpload(e: React.ChangeEvent<HTMLInputElement>) {
  const file = e.target.files?.[0];
  if (!file) return;

  setIsUploading(true);
  try {
    // 把 PDF 文件转成二进制数组
    const arrayBuffer = await file.arrayBuffer();
    
    // 加载 PDF
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';

    // 遍历 PDF 的每一页，提取文字
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item: any) => item.str).join(' ');
      fullText += pageText + '\n';
    }

    if (fullText.trim()) {
      setResume(fullText);
    } else {
      alert("这个 PDF 可能是图片扫描件，提取不到文字哦，请换一个或者手动输入。");
    }
  } catch (error) {
    console.error(error);
    alert("PDF 解析失败，请重试。");
  } finally {
    setIsUploading(false);
  }
}

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-lg">
        <h1 className="text-3xl font-extrabold text-gray-800 mb-2 text-center">AI 模拟面试官</h1>
        <p className="text-gray-500 text-center mb-8">你的专属 AI 面试教练，助你拿到心仪 Offer</p >
        
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">1. 选择面试官风格</label>
          <select 
            value={personality} 
            onChange={(e) => setPersonality(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-gray-50"
          >
            <option value="温和引导型">温和引导型（适合新手）</option>
            <option value="压力追问型">压力追问型（职场真实）</option>
            <option value="沉默观察型">沉默观察型（抗压测试）</option>
          </select>
        </div>

        <div className="mb-8">
  <div className="flex justify-between items-center mb-2">
    <label className="block text-sm font-semibold text-gray-700">2. 输入简历 / 上传文件</label>
    <div className="flex gap-4">
      {/* 图片上传 */}
      <label className="cursor-pointer text-sm text-blue-600 font-semibold hover:text-blue-800">
        {isUploading ? '处理中...' : '📷 传截图'}
        <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={isUploading} />
      </label>
      {/* PDF 上传 */}
      <label className="cursor-pointer text-sm text-blue-600 font-semibold hover:text-blue-800">
        📄 传 PDF
        <input type="file" accept=".pdf" className="hidden" onChange={handlePdfUpload} disabled={isUploading} />
      </label>
    </div>
  </div>
  <textarea 
    value={resume}
    onChange={(e) => setResume(e.target.value)}
    placeholder="你的专业背景、项目经历等... (支持上传 PDF 自动解析)"
    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 h-32 resize-none bg-gray-50 text-sm"
  />
</div>

        <button 
          onClick={() => onStart(personality, resume)} 
          className="w-full py-4 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 shadow-md shadow-blue-200"
        >
          进入会议室
        </button>
      </div>
    </div>
  );
}