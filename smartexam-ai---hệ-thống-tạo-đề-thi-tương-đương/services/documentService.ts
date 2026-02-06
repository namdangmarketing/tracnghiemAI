
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from "docx";
import saveAs from "file-saver";
import { Exam } from "../types";

export const exportToDocx = async (exam: Exam) => {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            text: exam.title.toUpperCase(),
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            text: `Thời gian: ${exam.metadata.durationMinutes} phút | Tổng điểm: ${exam.metadata.totalPoints}`,
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),
          ...exam.questions.flatMap((q, index) => {
            const questionNodes = [
              new Paragraph({
                children: [
                  new TextRun({ text: `Câu ${index + 1}: `, bold: true }),
                  new TextRun({ text: q.text }),
                ],
                spacing: { before: 200 },
              }),
            ];

            if (q.type === 'multiple_choice' && q.options) {
              const optionsText = q.options.map((opt, i) => `${String.fromCharCode(65 + i)}. ${opt}`).join("    ");
              questionNodes.push(new Paragraph({ text: optionsText, indent: { left: 720 } }));
            }

            return questionNodes;
          }),
          new Paragraph({
            text: "--- HẾT ---",
            alignment: AlignmentType.CENTER,
            spacing: { before: 400 },
          }),
          new Paragraph({
            text: "ĐÁP ÁN VÀ LỜI GIẢI CHI TIẾT",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 800 },
          }),
          ...exam.questions.map((q, index) => (
            new Paragraph({
              children: [
                new TextRun({ text: `Câu ${index + 1}: `, bold: true }),
                new TextRun({ text: `Đáp án: ${q.answer}` }),
                new TextRun({ text: q.explanation ? `\nLời giải: ${q.explanation}` : "", italics: true }),
              ],
            })
          )),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  // Sử dụng saveAs từ default import
  if (typeof saveAs === 'function') {
    saveAs(blob, `${exam.title.replace(/\s+/g, '_')}.docx`);
  } else if ((saveAs as any).saveAs) {
    (saveAs as any).saveAs(blob, `${exam.title.replace(/\s+/g, '_')}.docx`);
  } else {
    // Fallback nếu cả 2 cách trên đều lỗi trong môi trường runtime cụ thể
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${exam.title.replace(/\s+/g, '_')}.docx`;
    a.click();
    URL.revokeObjectURL(url);
  }
};
