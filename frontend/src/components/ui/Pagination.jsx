import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { pageItems } from '@/lib/pagination'

const STEP =
  'min-h-10 rounded-[10px] border border-line bg-paper px-3.5 text-sm font-semibold transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-line'
const PAGE = 'size-10 rounded-[10px] text-sm font-semibold transition-colors duration-250'

export default function Pagination({ page, pageCount, onChange, label }) {
  const { t } = useTranslation()
  if (pageCount <= 1) return null

  return (
    <nav aria-label={label ?? t('common.pagination.label')} className="flex items-center gap-1.5">
      <button
        type="button"
        aria-label={t('common.pagination.previousPage')}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className={STEP}
      >
        {t('common.pagination.previous')}
      </button>
      <span className="px-2 text-sm font-semibold sm:hidden">
        {t('common.pagination.position', { page, total: pageCount })}
      </span>
      <ul className="hidden items-center gap-1 sm:flex">
        {pageItems(page, pageCount).map((item) => (
          <li key={item}>
            {typeof item === 'number' ? (
              <button
                type="button"
                aria-label={t('common.pagination.page', { page: item })}
                aria-current={item === page ? 'page' : undefined}
                onClick={() => onChange(item)}
                className={cn(PAGE, item === page ? 'bg-ink text-bone' : 'hover:bg-ink/5')}
              >
                {item}
              </button>
            ) : (
              <span aria-hidden="true" className="flex size-10 items-center justify-center text-muted">
                …
              </span>
            )}
          </li>
        ))}
      </ul>
      <button
        type="button"
        aria-label={t('common.pagination.nextPage')}
        disabled={page >= pageCount}
        onClick={() => onChange(page + 1)}
        className={STEP}
      >
        {t('common.pagination.next')}
      </button>
    </nav>
  )
}
