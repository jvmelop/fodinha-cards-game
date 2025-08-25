import React, { useEffect, useRef, useState } from "react"

import useGame from "../../hooks/useGame"

function SettingsPopup() {
  const [isOpen, setIsOpen] = useState(false)
  const { toggleSetting, playerSettings } = useGame()

  const popupRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null) // Add a ref for the button

  // Handle toggle for settings
  const handleToggle = (key: keyof typeof playerSettings) => {
    toggleSetting(key)
  }

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node) // Check if the gear button is not clicked
      ) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    } else {
      document.removeEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isOpen])

  return (
    <div className="settings-container">
      <div className="settings-inner-container">
        <button
          className="gear-button"
          onClick={() => setIsOpen(!isOpen)}
          ref={buttonRef} // Attach the ref to the button
        >
          ⚙️
        </button>

        {isOpen && (
          <div className="popup-balloon" ref={popupRef}>
            <div className="arrow-tip"></div>
            <ul className="settings-list">
              <li className="setting-item">
                <span>Auto Ready</span>
                <label className="switch">
                  <input type="checkbox" checked={playerSettings["auto-ready"]} onChange={() => handleToggle("auto-ready")} />
                  <span className="slider"></span>
                </label>
              </li>
              <li className="setting-item">
                <span>Auto Play Rounds Alone</span>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={playerSettings["auto-play-alone"]}
                    onChange={() => handleToggle("auto-play-alone")}
                  />
                  <span className="slider"></span>
                </label>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

export default SettingsPopup
