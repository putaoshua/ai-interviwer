'use client';

interface Props {
  report: any;
  onClose: () => void;
  onDrill: () => void;
}

export default function ReportModal({ report, onClose, onDrill }: Props) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white text-center">
          <h2 className="text-2xl font-bold mb-1">面试评估报告</h2>
          <p className="text-blue-100 text-sm">AI 专属定制反馈</p >
        </div>
        <div className="p-6">
          <div className="flex justify-center mb-6">
            <div className="w-24 h-24 rounded-full border-4 border-blue-500 flex items-center justify-center flex-col bg-blue-50">
              <span className="text-3xl font-extrabold text-blue-600">{report.score}</span>
              <span className="text-xs text-gray-500">综合得分</span>
            </div>
          </div>
          <div className="bg-red-50 border border-red-100 p-4 rounded-xl mb-6">
            <h3 className="text-red-800 font-bold mb-1 flex items-center gap-2">⚠️ 核心弱点</h3>
            <p className="text-red-600 text-sm leading-relaxed">{report.weakness}</p >
          </div>
          <div className="flex flex-col gap-3">
            <button onClick={onDrill} className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl hover:shadow-lg transition">
              针对此弱点，马上再练一次！
            </button>
            <button onClick={onClose} className="w-full py-3 bg-gray-100 text-gray-600 font-semibold rounded-xl hover:bg-gray-200 transition">
              关闭报告
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}