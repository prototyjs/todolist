import { storage } from './storage.js'

class Notifications {
  static PERMISSION_KEY = "notifications-permission-asked"

  constructor(options = {}) {
    this.icon = options.icon
    this.sound = options.sound
    this.tag = options.tag
    this.renotify = options.renotify
  }

  async #getRegistration() {
    return navigator.serviceWorker.ready
  }

  async setupAutoPermission(onGranted) {
    if (!Notifications.isSupported()) return

    let asked = null
    try {
      asked = await storage.get(Notifications.PERMISSION_KEY)
    } catch {}
    if (asked) return

    if (Notification.permission !== "default") {
      void storage.set(Notifications.PERMISSION_KEY, true).catch(() => {})
      return
    }

    const askOnce = async () => {
      document.removeEventListener("click", askOnce, true)
      document.removeEventListener("touchstart", askOnce, true)

      try {
        const permission = await Notification.requestPermission()
        console.log("[Notifications] Permission:", permission)

        if (permission === "granted" && typeof onGranted === "function") {
          onGranted()
        }
      } catch (e) {
        console.warn("[Notifications] Bad request:", e)
      }

      void storage.set(Notifications.PERMISSION_KEY, true).catch(() => {})
    }

    document.addEventListener("click", askOnce, { capture: true, once: true })
    document.addEventListener("touchstart", askOnce, {
      capture: true,
      once: true,
    })
  }

  static isSupported() {
    return "Notification" in window && "serviceWorker" in navigator
  }

  async show(title, options = {}) {
    if (!Notifications.isSupported()) {
      console.log("[Notifications] not supported")
      return
    }

    if (Notification.permission !== "granted") {
      console.log("[Notifications] not allow")
      return
    }
    const reg = await this.#getRegistration()
    await reg.showNotification(title, {
      icon: this.icon,
      ...options,
    })
  }
}

export { Notifications }
