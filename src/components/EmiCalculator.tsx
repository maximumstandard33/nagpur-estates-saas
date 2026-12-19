import { useState } from 'react';
import { Calculator } from 'lucide-react';
import { calculateEmi, formatINR, formatINRFull } from '@/lib/helpers';

// Interactive Home Loan EMI planner shown on the property detail page
export function EmiCalculator({ propertyPrice }: { propertyPrice: number }) {
  const [downPercent, setDownPercent] = useState(20);
  const [rate, setRate] = useState(8.65);
  const [years, setYears] = useState(20);

  // Recalculate monthly EMI whenever any slider changes
  const emi = calculateEmi(propertyPrice, downPercent, rate, years);

  return (
    <div className="rounded-2xl border border-hairline bg-white p-6 shadow-soft">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <Calculator className="h-4 w-4" />
        </div>
        <div>
          <h3 className="font-serif text-2xl font-bold text-ink">Home Loan &amp; EMI Planner</h3>
          <p className="text-xs text-muted">Adjust down payment, interest rate, and tenure.</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-muted">Down Payment ({downPercent}%)</span>
              <span className="font-mono text-ink tabular">{formatINR(emi.downPayment)}</span>
            </div>
            <input
              type="range"
              min={10}
              max={60}
              step={5}
              value={downPercent}
              onChange={(e) => setDownPercent(Number(e.target.value))}
              aria-label="Down payment percentage"
              className="mt-2 w-full accent-brand-600"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-muted">Interest Rate (p.a.)</span>
              <span className="font-mono text-ink tabular">{rate.toFixed(2)}%</span>
            </div>
            <input
              type="range"
              min={7}
              max={12}
              step={0.05}
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              aria-label="Annual interest rate"
              className="mt-2 w-full accent-brand-600"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-muted">Loan Tenure</span>
              <span className="font-mono text-ink tabular">{years} years</span>
            </div>
            <input
              type="range"
              min={5}
              max={30}
              step={1}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              aria-label="Loan tenure in years"
              className="mt-2 w-full accent-brand-600"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-hairline bg-canvas p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Estimated Monthly EMI</p>
            <p className="mt-1 font-mono text-3xl font-bold text-brand-700 tabular">
              {formatINRFull(emi.monthlyEmi)}
              <span className="text-sm font-normal text-muted">/mo</span>
            </p>
          </div>

          <div className="my-4">
            <div className="flex h-2.5 overflow-hidden rounded-full bg-brass-100">
              <div
                className="bg-brand-600 transition-all duration-300"
                style={{ width: `${emi.principalSharePercent}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-muted">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-brand-600" /> Principal ({emi.principalSharePercent}%)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-brass-500" /> Interest ({100 - emi.principalSharePercent}%)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-hairline pt-3 text-xs">
            <div>
              <p className="text-muted">Loan Amount</p>
              <p className="font-mono font-semibold text-ink tabular">{formatINR(emi.loanAmount)}</p>
            </div>
            <div>
              <p className="text-muted">Total Interest</p>
              <p className="font-mono font-semibold text-ink tabular">{formatINR(emi.totalInterest)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
