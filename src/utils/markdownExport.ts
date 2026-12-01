import type { VideoAnalysisResult } from '../types/analysis';

export function buildPersianMarkdown(result: VideoAnalysisResult): string {
  const lines: string[] = [];

  lines.push(`# ${result.persianTitle}`);
  lines.push('');
  lines.push(`- **عنوان اصلی:** ${result.metadata.title}`);
  lines.push(`- **کانال:** ${result.metadata.authorName}`);
  lines.push(`- **نشانی ویدیو:** ${result.metadata.canonicalUrl}`);
  lines.push(`- **زبان مبدأ:** ${result.detectedLanguage}`);
  lines.push(`- **مدت تخمینی:** ${result.estimatedDuration}`);
  lines.push(`- **موضوعات:** ${result.topics.join('، ')}`);
  lines.push('');

  lines.push('## پیام محوری');
  lines.push(result.coreThesis);
  lines.push('');

  lines.push('## خلاصه اجرایی');
  lines.push(result.executiveSummary);
  lines.push('');

  lines.push('## نکات کلیدی');
  result.keyTakeaways.forEach((item, index) => {
    lines.push(`${index + 1}. ${item}`);
  });
  lines.push('');

  lines.push('## تحلیل ساختار و عناصر بصری');
  lines.push(result.visualAndStructuralAnalysis);
  lines.push('');

  lines.push('## ترجمه و تحلیل همزمان (خط زمانی)');
  result.timeline.forEach((seg) => {
    lines.push(`### [${seg.startTime} - ${seg.endTime}] ${seg.sectionTitle}`);
    lines.push(`**ترجمه همزمان:** ${seg.simultaneousTranslation}`);
    lines.push('');
    lines.push(`**یادداشت تحلیلی:** ${seg.analyticalNote}`);
    lines.push('');
  });

  if (result.glossary.length > 0) {
    lines.push('## واژه‌نامه تخصصی');
    lines.push('| اصطلاح | معادل فارسی | توضیح |');
    lines.push('| --- | --- | --- |');
    result.glossary.forEach((item) => {
      lines.push(`| ${item.term} | ${item.persianEquivalent} | ${item.explanation} |`);
    });
    lines.push('');
  }

  lines.push('## ارزیابی نقادانه و کاربردها');
  lines.push('### نقاط قوت');
  result.criticalInsights.strengths.forEach((s) => lines.push(`- ${s}`));
  lines.push('');
  lines.push('### محدودیت‌ها و پرسش‌های باز');
  result.criticalInsights.limitationsOrQuestions.forEach((l) => lines.push(`- ${l}`));
  lines.push('');
  lines.push('### کاربردهای عملی');
  result.criticalInsights.practicalApplications.forEach((p) => lines.push(`- ${p}`));

  return lines.join('\n');
}

export function downloadMarkdownFile(result: VideoAnalysisResult): void {
  const content = buildPersianMarkdown(result);
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `youtube-analysis-${result.metadata.videoId}.md`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
