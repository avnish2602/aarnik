import { useEffect, useState } from 'react'
import { listeners, type Toast } from './use-toast'
import { cn } from '../../utils/cn'
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react'

const icons = {
  default: null,
  success: <CheckCircle size={15} className="text-green-500" />,
  error: <XCircle size={15} className="text-red-500" />,
  warning: <AlertCircle size={15} className="text-yellow-500" />,
}

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([])
  useEffect(() => {
    listeners.push(setToasts)
    return () => { listeners.splice(listeners.indexOf(setToasts), 1) }
  }, [])
  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map(t => (
        <div key={t.id}
          className={cn('bg-white border rounded-lg shadow-lg p-4 flex items-start gap-3 pointer-events-auto animate-in slide-in-from-right-5 fade-in-0')}>
          {icons[t.type || 'default']}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">{t.title}</p>
            {t.description && <p className="text-xs text-muted-foreground mt-0.5">{t.description}</p>}
          </div>
        </div>
      ))}
    </div>
  )
}
