const pending = new Map()

export const storage = {
	async get(key) {
		try {
			const raw = localStorage.getItem(key)
			return raw === null ? null : JSON.parse(raw)
		} catch (error) {
			console.error(`Storage read error (${key}):`, error)
			return null
		}
	},

	set(key, value) {
		if (value === undefined) return Promise.resolve()
		const raw = JSON.stringify(value)
		const prev = pending.get(key) ?? Promise.resolve()
		const next = prev.catch(() => {}).then(() => {
			localStorage.setItem(key, raw)
		})
		pending.set(key, next)
		next.finally(() => {
			if (pending.get(key) === next) pending.delete(key)
		})
		return next
	}
}
