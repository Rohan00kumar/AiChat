import React from 'react';
import { FileText, Download, ExternalLink, ArrowRight } from 'lucide-react';
import { downloadDocument } from '../services/api';

const AdaptiveCardRenderer = ({ card, onCardAction, user }) => {
  if (!card) return null;

  const handleActionClick = (action) => {
    const titleLower = (action.title || '').toLowerCase();
    
    // Check if action is a document download
    if (titleLower.includes('download') || titleLower.includes('payslip') || titleLower.includes('form-16') || titleLower.includes('e-card') || titleLower.includes('pdf')) {
      const downloadedFile = downloadDocument(action.title, card.title || 'Document', user);
      if (onCardAction) {
        onCardAction({ ...action, isDownload: true, downloadedFile });
      }
      return;
    }

    if (onCardAction) {
      onCardAction(action);
    }

    if (action.url && action.url.startsWith('http') && !action.url.includes('sharepoint')) {
      window.open(action.url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="mt-3 p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-md backdrop-blur-md max-w-md w-full transition-all">
      {card.title && (
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100 dark:border-slate-800 text-blue-600 dark:text-blue-400 font-bold text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-500" />
            <span>{card.title}</span>
          </div>
          <span className="px-2 py-0.5 rounded text-[10px] bg-blue-500/10 font-semibold">Verified</span>
        </div>
      )}

      {/* Facts Grid */}
      {card.facts && (
        <div className="grid grid-cols-2 gap-2.5 my-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs">
          {card.facts.map((fact, fIdx) => (
            <div key={fIdx} className="flex flex-col">
              <span className="text-[10px] text-slate-400 font-medium">{fact.title}</span>
              <span className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">{fact.value}</span>
            </div>
          ))}
        </div>
      )}

      {/* Card Actions / Interactive Buttons */}
      {card.actions && (
        <div className="mt-3 pt-2 flex flex-wrap gap-2 border-t border-slate-100 dark:border-slate-800">
          {card.actions.map((act, aIdx) => {
            const isDL = (act.title || '').toLowerCase().includes('download') || (act.title || '').toLowerCase().includes('pdf');
            return (
              <button
                key={aIdx}
                type="button"
                onClick={() => handleActionClick(act)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
              >
                <span>{act.title}</span>
                {isDL ? (
                  <Download className="w-3.5 h-3.5 text-blue-200" />
                ) : act.url && act.url.startsWith('http') ? (
                  <ExternalLink className="w-3 h-3" />
                ) : (
                  <ArrowRight className="w-3 h-3" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdaptiveCardRenderer;
