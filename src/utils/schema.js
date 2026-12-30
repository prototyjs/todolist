const TaskDefaults = {
	title: '',
	description: '',
	spotlighted: false,
	categoryId: 'general',
	createdAt: '',
	updatedAt: '',
	completed: false,
	removed: false,
	date: null,
	notificationsAt: '',
	durationAt: '',
	repeatInterval: '',
	removedAt: null
}

const TaskKeys = Object.keys(TaskDefaults)

export function sanitizeTask(raw) {
	if (!raw || typeof raw !== 'object') return null
	const task = { ...TaskDefaults, id: raw.id || '' }
	for (const key of TaskKeys) {
		if (key in raw) task[key] = raw[key]
	}
	if (!task.id) return null
	return task
}

export function sanitizeCategoryData(raw) {
	if (!Array.isArray(raw)) return [{ id: 'inbox', title: 'inbox', categories: [{ id: 'general', title: 'general', count: 0 }] }]
	return raw
		.map(folder => {
			if (!folder || typeof folder !== 'object') return null
			const cats = Array.isArray(folder.categories)
				? folder.categories.map(c => ({
						id: c.id || '',
						title: c.title || '',
						count: typeof c.count === 'number' ? c.count : 0
				  })).filter(c => c.id)
				: []
			return {
				id: folder.id || '',
				title: folder.title || '',
				categories: cats
			}
		})
		.filter(f => f.id)
}
