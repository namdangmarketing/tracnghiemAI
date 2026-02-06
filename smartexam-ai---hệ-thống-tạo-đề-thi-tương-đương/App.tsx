
import React, { useState, useCallback } from 'react';
import { analyzeOriginalContent, generateSimilarExams } from './services/geminiService';
import { exportToDocx } from './services/documentService';
import { AppStatus, Exam, GenerationConfig } from './types';
import MathRenderer from './components/MathRenderer';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>('idle');
  const [originalExam, setOriginalExam] = useState<Exam | null>(null);
  const [generatedExams, setGeneratedExams] = useState<Exam[]>([]);
  const [inputText, setInputText] = useState('');
  const [config, setConfig] = useState<GenerationConfig>({ count: 1, variationLevel: 'medium' });
  const [selectedExamIndex, setSelectedExamIndex] = useState(0);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setStatus('uploading');
    
    // For simplicity in this demo, we convert to base64 for Gemini if it's an image
    // In a real app, we'd use a PDF parser or DOCX parser
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      const cleanBase64 = base64.split(',')[1];
      
      try {
        setStatus('analyzing');
        const analyzed = await analyzeOriginalContent({
          mimeType: file.type,
          data: cleanBase64
        });
        setOriginalExam(analyzed);
        setStatus('reviewing');
      } catch (error) {
        console.error("Error analyzing file:", error);
        alert("Có lỗi khi phân tích file. Vui lòng thử lại.");
        setStatus('idle');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTextSubmit = async () => {
    if (!inputText.trim()) return;
    setStatus('analyzing');
    try {
      const analyzed = await analyzeOriginalContent(inputText);
      setOriginalExam(analyzed);
      setStatus('reviewing');
    } catch (error) {
      console.error(error);
      alert("Có lỗi khi phân tích văn bản.");
      setStatus('idle');
    }
  };

  const startGenerating = async () => {
    if (!originalExam) return;
    setStatus('generating');
    try {
      const results = await generateSimilarExams(originalExam, config.count);
      setGeneratedExams(results);
      setSelectedExamIndex(0);
      setStatus('reviewing');
    } catch (error) {
      console.error(error);
      alert("Lỗi khi sinh đề tương tự.");
      setStatus('reviewing');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">SmartExam AI</h1>
            <p className="text-xs text-slate-500 font-medium">Hệ thống tạo đề thi thông minh</p>
          </div>
        </div>
        {originalExam && (
          <button 
            onClick={() => { setOriginalExam(null); setGeneratedExams([]); setStatus('idle'); }}
            className="text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors"
          >
            Tạo đề mới
          </button>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8">
        {status === 'idle' && (
          <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-extrabold text-slate-900">Nâng tầm việc soạn đề thi</h2>
              <p className="text-lg text-slate-600">Tải lên đề gốc của bạn, AI sẽ phân tích và tạo ra hàng loạt đề thi tương đương chỉ trong giây lát.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:border-indigo-300 transition-all group">
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 mb-6 group-hover:scale-110 transition-transform">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                </div>
                <h3 className="text-xl font-bold mb-2">Tải lên File</h3>
                <p className="text-slate-500 mb-6 text-sm">Hỗ trợ PDF, Ảnh (JPG/PNG) và Word (.docx).</p>
                <label className="block w-full text-center py-3 bg-indigo-600 text-white rounded-xl font-semibold cursor-pointer hover:bg-indigo-700 transition-colors">
                  Chọn File
                  <input type="file" className="hidden" accept=".pdf,.png,.jpg,.jpeg,.docx" onChange={handleFileUpload} />
                </label>
              </div>

              <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:border-indigo-300 transition-all group">
                <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 mb-6 group-hover:scale-110 transition-transform">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                </div>
                <h3 className="text-xl font-bold mb-2">Dán văn bản</h3>
                <p className="text-slate-500 mb-6 text-sm">Nhập trực tiếp nội dung đề thi từ nguồn khác.</p>
                <textarea 
                  className="w-full h-24 p-3 border border-slate-200 rounded-xl mb-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  placeholder="Dán nội dung đề tại đây..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                />
                <button 
                  onClick={handleTextSubmit}
                  className="w-full py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors"
                >
                  Xác nhận
                </button>
              </div>
            </div>
          </div>
        )}

        {(status === 'analyzing' || status === 'generating') && (
          <div className="flex flex-col items-center justify-center py-20 animate-pulse">
            <div className="w-20 h-20 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-8"></div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">
              {status === 'analyzing' ? 'Đang phân tích đề gốc...' : 'Đang khởi tạo các đề tương đương...'}
            </h3>
            <p className="text-slate-500">Hệ thống AI đang xử lý cấu trúc và nội dung chuyên sâu.</p>
          </div>
        )}

        {status === 'reviewing' && originalExam && (
          <div className="grid lg:grid-cols-12 gap-8">
            {/* Sidebar Controls */}
            <aside className="lg:col-span-3 space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
                  Tùy chỉnh đề sinh
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Số lượng đề mới</label>
                    <input 
                      type="number" min="1" max="10"
                      className="w-full p-2 border border-slate-200 rounded-lg"
                      value={config.count}
                      onChange={(e) => setConfig({ ...config, count: parseInt(e.target.value) || 1 })}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Độ biến đổi</label>
                    <select 
                      className="w-full p-2 border border-slate-200 rounded-lg"
                      value={config.variationLevel}
                      onChange={(e) => setConfig({ ...config, variationLevel: e.target.value as any })}
                    >
                      <option value="low">Thấp (Chỉ thay số)</option>
                      <option value="medium">Trung bình (Thay bối cảnh)</option>
                      <option value="high">Cao (Sáng tạo câu hỏi mới)</option>
                    </select>
                  </div>
                  <button 
                    onClick={startGenerating}
                    className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-all flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    Sinh đề ngay
                  </button>
                </div>
              </div>

              {generatedExams.length > 0 && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <h3 className="font-bold text-slate-900 mb-4">Danh sách đề</h3>
                  <div className="space-y-2">
                    <button 
                      onClick={() => setSelectedExamIndex(-1)}
                      className={`w-full text-left p-3 rounded-xl border transition-all ${selectedExamIndex === -1 ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'border-transparent text-slate-600 hover:bg-slate-50'}`}
                    >
                      Đề gốc
                    </button>
                    {generatedExams.map((_, i) => (
                      <button 
                        key={i}
                        onClick={() => setSelectedExamIndex(i)}
                        className={`w-full text-left p-3 rounded-xl border transition-all ${selectedExamIndex === i ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-semibold' : 'border-transparent text-slate-600 hover:bg-slate-50'}`}
                      >
                        Đề tương đương {i + 1}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </aside>

            {/* Content Preview */}
            <div className="lg:col-span-9 space-y-6">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-8 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-800">
                    {selectedExamIndex === -1 ? 'Bản xem trước: Đề gốc' : `Bản xem trước: Đề tương đương ${selectedExamIndex + 1}`}
                  </h2>
                  <button 
                    onClick={() => exportToDocx(selectedExamIndex === -1 ? originalExam : generatedExams[selectedExamIndex])}
                    className="flex items-center gap-2 bg-white border border-slate-300 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors shadow-sm"
                  >
                    <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9v-2h2v2zm0-4H9V7h2v5z"/></svg>
                    Tải file Word (.docx)
                  </button>
                </div>
                
                <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto">
                  {(selectedExamIndex === -1 ? originalExam : generatedExams[selectedExamIndex]).questions.map((q, idx) => (
                    <div key={q.id || idx} className="p-6 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:shadow-md transition-all">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex-1">
                          <span className="inline-block px-2 py-1 bg-indigo-100 text-indigo-700 text-[10px] font-bold uppercase tracking-wider rounded-md mb-2">
                            {q.type === 'multiple_choice' ? 'Trắc nghiệm' : 'Tự luận'} • {q.difficulty}
                          </span>
                          <MathRenderer text={`Câu ${idx + 1}: ${q.text}`} className="text-lg font-medium text-slate-800" />
                        </div>
                      </div>

                      {q.type === 'multiple_choice' && q.options && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 ml-4">
                          {q.options.map((opt, i) => (
                            <div key={i} className="flex items-center gap-2 text-slate-600">
                              <span className="w-6 h-6 flex items-center justify-center bg-white border border-slate-200 rounded-full text-xs font-bold shrink-0">
                                {String.fromCharCode(65 + i)}
                              </span>
                              <MathRenderer text={opt} />
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="mt-6 pt-4 border-t border-slate-100">
                        <details className="group cursor-pointer">
                          <summary className="text-sm font-semibold text-indigo-600 flex items-center gap-1 list-none group-open:mb-4">
                            <svg className="w-4 h-4 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                            Xem đáp án và lời giải
                          </summary>
                          <div className="bg-white p-4 rounded-lg border border-indigo-50 space-y-2">
                            <div className="flex gap-2">
                              <span className="font-bold text-slate-900">Đáp án:</span>
                              <MathRenderer text={q.answer} className="text-slate-700" />
                            </div>
                            {q.explanation && (
                              <div className="flex gap-2">
                                <span className="font-bold text-slate-900">Lời giải:</span>
                                <MathRenderer text={q.explanation} className="text-slate-600 italic text-sm" />
                              </div>
                            )}
                          </div>
                        </details>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 px-6 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center text-white">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
              </div>
              <span className="text-white font-bold text-lg">SmartExam AI</span>
            </div>
            <p className="max-w-xs text-sm">Hệ thống ứng dụng trí tuệ nhân tạo thế hệ mới cho giáo dục Việt Nam.</p>
          </div>
          <div className="flex gap-8 text-sm">
            <a href="#" className="hover:text-white transition-colors">Điều khoản</a>
            <a href="#" className="hover:text-white transition-colors">Bảo mật</a>
            <a href="#" className="hover:text-white transition-colors">Liên hệ</a>
          </div>
          <p className="text-xs">© 2024 SmartExam AI. Built with Gemini 3 Pro.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
