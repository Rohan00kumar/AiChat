import React from 'react';

const FormattedMessage = ({ text }) => {
  if (!text) return null;

  // Split message into paragraphs/lines
  const lines = text.split('\n');

  // Process line to remove raw symbols like ** and render clean elements
  const renderFormattedLine = (line, lineIdx) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={lineIdx} className="h-2" />;

    // Check if line is a bullet point (starts with •, -, *)
    const isBullet = /^[•\-\*]\s+/.test(trimmed);
    const isNumbered = /^\d+\.\s+/.test(trimmed);

    // Clean text by stripping leading list markers
    let contentText = trimmed;
    let numberDigit = null;

    if (isBullet) {
      contentText = trimmed.replace(/^[•\-\*]\s+/, '');
    } else if (isNumbered) {
      const match = trimmed.match(/^(\d+)\.\s+(.*)/);
      if (match) {
        numberDigit = match[1];
        contentText = match[2];
      }
    }

    // Function to parse inline bolding (**text**) or clean up symbols completely
    const parseInlineStyles = (rawText) => {
      // Split by ** delimiters
      const parts = rawText.split(/(\*\*.*?\*\*)/g);
      return parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          const innerText = part.slice(2, -2).replace(/[\*\_\`]/g, ''); // strip any extra symbols
          return (
            <span key={index} className="font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-1 py-0.5 rounded mx-0.5">
              {innerText}
            </span>
          );
        }
        // Clean out any stray stray symbols if present
        const cleanedPart = part.replace(/[\*\_\`]/g, '');
        return <span key={index}>{cleanedPart}</span>;
      });
    };

    if (isBullet) {
      return (
        <div key={lineIdx} className="flex items-start gap-2 my-1.5 pl-1">
          <span className="w-2 h-2 rounded-full bg-blue-500 dark:bg-blue-400 mt-1.5 shrink-0 shadow-sm" />
          <div className="text-slate-800 dark:text-slate-100 flex-1 leading-relaxed">
            {parseInlineStyles(contentText)}
          </div>
        </div>
      );
    }

    if (isNumbered) {
      return (
        <div key={lineIdx} className="flex items-start gap-2.5 my-2 pl-0.5">
          <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 shadow-sm">
            {numberDigit}
          </span>
          <div className="text-slate-800 dark:text-slate-100 flex-1 leading-relaxed">
            {parseInlineStyles(contentText)}
          </div>
        </div>
      );
    }

    return (
      <p key={lineIdx} className="my-1 text-slate-800 dark:text-slate-100 leading-relaxed">
        {parseInlineStyles(contentText)}
      </p>
    );
  };

  return (
    <div className="space-y-1 text-xs sm:text-sm font-normal">
      {lines.map((line, idx) => renderFormattedLine(line, idx))}
    </div>
  );
};

export default FormattedMessage;
