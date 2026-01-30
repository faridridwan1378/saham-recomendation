import { CheckCircle2, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import type { ChecklistCategory } from '@/types/stock';
import { cn } from '@/utils/cn';

interface TradingChecklistProps {
  categories: ChecklistCategory[];
}

export function TradingChecklist({ categories }: TradingChecklistProps) {
  const [expandedCategories, setExpandedCategories] = useState<string[]>(
    categories.map(c => c.name)
  );

  const toggleCategory = (name: string) => {
    setExpandedCategories(prev =>
      prev.includes(name)
        ? prev.filter(n => n !== name)
        : [...prev, name]
    );
  };

  const totalScore = categories.reduce((sum, c) => sum + c.score, 0);
  const totalMax = categories.reduce((sum, c) => sum + c.maxScore, 0);
  const percentage = Math.round((totalScore / totalMax) * 100);

  return (
    <div className="bg-gray-800 rounded-xl p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Trading Checklist</h3>
        <div className={cn(
          "px-3 py-1 rounded-full text-sm font-bold",
          percentage >= 80 ? "bg-green-500/20 text-green-400" :
          percentage >= 60 ? "bg-yellow-500/20 text-yellow-400" :
          "bg-red-500/20 text-red-400"
        )}>
          {totalScore}/{totalMax} ({percentage}%)
        </div>
      </div>

      <div className="space-y-3">
        {categories.map((category) => (
          <div key={category.name} className="bg-gray-700/50 rounded-lg overflow-hidden">
            <button
              onClick={() => toggleCategory(category.name)}
              className="w-full flex items-center justify-between p-3 hover:bg-gray-700 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
                  category.score === category.maxScore ? "bg-green-500/20 text-green-400" :
                  category.score >= category.maxScore / 2 ? "bg-yellow-500/20 text-yellow-400" :
                  "bg-red-500/20 text-red-400"
                )}>
                  {category.score}/{category.maxScore}
                </div>
                <span className="text-white font-medium">{category.name}</span>
              </div>
              {expandedCategories.includes(category.name) ? (
                <ChevronUp className="w-5 h-5 text-gray-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-400" />
              )}
            </button>

            {expandedCategories.includes(category.name) && (
              <div className="px-3 pb-3 space-y-2">
                {category.items.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      "flex items-start gap-3 p-2 rounded-lg transition-colors",
                      item.checked ? "bg-green-500/10" : "bg-red-500/10"
                    )}
                  >
                    {item.checked ? (
                      <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className={cn(
                        "text-sm",
                        item.checked ? "text-green-300" : "text-red-300"
                      )}>
                        {item.label}
                      </p>
                      {item.details && (
                        <p className="text-xs text-gray-400 mt-0.5">{item.details}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
