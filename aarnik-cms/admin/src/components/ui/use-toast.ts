// use-toast.ts
import { useState, useCallback } from 'react'

type ToastType = 'default' | 'success' | 'error' | 'warning'
interface Toast { id: string; title: string; description?: string; type?: ToastType }

let listeners: Array<(toasts: Toast[]) => void> = []
let toasts: Toast[] = []

function dispatch(toast: Toast) {
  toasts = [...toasts, toast]
  listeners.forEach(l => l(toasts))
  setTimeout(() => {
    toasts = toasts.filter(t => t.id !== toast.id)
    listeners.forEach(l => l(toasts))
  }, 4000)
}

export function useToast() {
  const toast = useCallback(({ title, description, type = 'default' }: Omit<Toast, 'id'>) => {
    dispatch({ id: Math.random().toString(36).slice(2), title, description, type })
  }, [])
  return { toast }
}

export { type Toast }
export { listeners, toasts }
