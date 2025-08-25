import React from "react"

export interface ModalProps {
  isOpen: boolean
  onClose?: () => void
  title?: string
  children: React.ReactNode
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null

  return (
    <div className="app-modal-overlay">
      <div className="app-modal-content">
        <div className="app-modal-header">
          {title && <h2>{title}</h2>}
          {onClose && (
            <button className="app-modal-close" onClick={onClose}>
              &times;
            </button>
          )}
        </div>
        <div className="app-modal-body">{children}</div>
      </div>
    </div>
  )
}

export default Modal
