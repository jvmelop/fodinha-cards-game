import { createContext, PropsWithChildren, useState } from 'react'

type ToastType = 'success' | 'error' | 'info' | 'warning'

interface Toast {
  id: number
  message: string
  type: ToastType
}

interface ToastContextProps {
  toast: (message: string, type: ToastType, duration: number) => void
}

const ToastContext = createContext<ToastContextProps>({} as ToastContextProps)

export const ToastProvider = ({ children }: PropsWithChildren) => {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = (message: string, type: ToastType) => {
    const id = Date.now()
    const newToast: Toast = { id, message, type }
    setToasts((prevToasts) => [...prevToasts, newToast])
    return id
  }

  const removeToast = (id: number) => {
    setToasts((prevToasts) => prevToasts.filter((toast) => toast.id !== id))
  }

  const toast = (message: string, type: ToastType, duration: number) => {
    const id = addToast(message, type)
    setTimeout(() => {
      removeToast(id)
    }, duration)
  }

  return (
    <ToastContext.Provider value={{ toast }}>
      <div className="toast-message-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast-message ${toast.type}`}>
            <span>{toast.message}</span>
            <button onClick={() => removeToast(toast.id)}>🗙</button>
          </div>
        ))}
      </div>
      {children}
    </ToastContext.Provider>
  )
}

export default ToastContext
