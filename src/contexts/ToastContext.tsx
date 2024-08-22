import { createContext, useState } from 'react'

interface ToastContextInterface {
  toast: (message: string, duration: number) => void
}

const ToastContext = createContext<ToastContextInterface>({} as ToastContextInterface)

export function ToastProvider({ children }: React.PropsWithChildren) {
  const [showErrorMessage, setShowErrorMessage] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  function toast(message: string, duration: number) {
    setErrorMessage(message)
    setShowErrorMessage(true)

    setTimeout(() => {
      setErrorMessage('')
      setShowErrorMessage(false)
    }, duration)
  }

  const Toast = () => {
    console.log('>>', errorMessage, showErrorMessage)
    return <>{showErrorMessage && <div className="notification-alert notification-alert--error">{errorMessage}</div>}</>
  }

  return (
    <ToastContext.Provider
      value={{
        toast,
      }}
    >
      {children}
      <Toast />
    </ToastContext.Provider>
  )
}

export default ToastContext
