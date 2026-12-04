import { Check, Minus } from 'lucide-react'
import {
  VANTIX_BUSINESS_COMPARISON_ROWS,
  VANTIX_BUSINESS_PLANS,
  VANTIX_BUSINESS_PLAN_ORDER,
  VANTIX_BUSINESS_POPULAR_PLAN,
  type ComparisonCell,
} from '../../shared/vantixBusinessPlans'

function Cell({ value }: { value: ComparisonCell }) {
  if (value === true) return <Check className="mx-auto h-5 w-5 text-vantix-cyan" aria-label="כלול" />
  if (value === false) return <Minus className="mx-auto h-5 w-5 text-vantix-fg-subtle" aria-label="לא כלול" />
  return <span className="text-sm font-medium text-vantix-fg">{value}</span>
}

/** טבלת השוואה בין המסלולים. הנתונים ב-`VANTIX_BUSINESS_COMPARISON_ROWS`. */
export function VantixBusinessPlanComparison() {
  return (
    <section className="mx-auto mt-16 max-w-4xl" aria-labelledby="vantix-biz-compare-heading" data-testid="plan-comparison">
      <h2
        id="vantix-biz-compare-heading"
        className="mb-6 text-center font-display text-2xl font-bold text-vantix-fg md:text-3xl"
      >
        השוואת מסלולים
      </h2>
      <div className="vantix-soft-card overflow-hidden rounded-2xl">
        <table className="w-full table-fixed border-collapse text-center">
          <thead>
            <tr className="border-b border-vantix-line/10">
              <th scope="col" className="w-[34%] px-3 py-3 text-start text-sm font-semibold text-vantix-fg-muted">
                יתרון
              </th>
              {VANTIX_BUSINESS_PLAN_ORDER.map((id) => (
                <th
                  key={id}
                  scope="col"
                  className={`px-2 py-3 text-base font-bold ${
                    id === VANTIX_BUSINESS_POPULAR_PLAN ? 'bg-vantix-cyan/10 text-vantix-cyan' : 'text-vantix-fg'
                  }`}
                >
                  {VANTIX_BUSINESS_PLANS[id].label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {VANTIX_BUSINESS_COMPARISON_ROWS.map((row) => (
              <tr key={row.id} data-testid={`compare-${row.id}`} className="border-b border-vantix-line/10 last:border-b-0">
                <th scope="row" className="px-3 py-3 text-start text-sm font-medium leading-snug text-vantix-fg">
                  {row.label}
                </th>
                {VANTIX_BUSINESS_PLAN_ORDER.map((id) => (
                  <td
                    key={id}
                    className={`px-2 py-3 ${id === VANTIX_BUSINESS_POPULAR_PLAN ? 'bg-vantix-cyan/[0.06]' : ''}`}
                  >
                    <Cell value={row.cells[id]} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
