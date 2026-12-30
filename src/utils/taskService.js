import { generateId } from './generateId.js'
import { storage } from './storage.js'
import { sanitizeTask } from './schema.js'

export default class Service {
	#ready = null

	constructor() {
		this.storageKey = 'rayDoDB'
		this.deletedKey = 'rayDoDeleted'
		this.pinsKey = 'rayDoPin'
		this.todos = []
		this.deleted = []
		this.pins = []
		this.maxPins = 1
		this.generateId = generateId
		this.loaded = false
	}

	async init() {
		return (this.#ready ??= this.#load())
	}

	async #load() {
		try {
			this.todos = (await this.load(this.storageKey)).map(sanitizeTask).filter(Boolean)
			this.deleted = (await this.load(this.deletedKey)).map(sanitizeTask).filter(Boolean)
			this.pins = await this.load(this.pinsKey)
		} catch (error) {
			console.error('Error loading:', error)
			this.todos = []
			this.deleted = []
			this.pins = []
		} finally {
			this.loaded = true
		}
	}

	async load(key) {
		const data = await storage.get(key)
		return Array.isArray(data) ? data : []
	}

	#ensureLoaded() {
		if (!this.loaded) {
			throw new Error('TaskService is not initialized')
		}
	}

	async #persist(key, value) {
		await storage.set(key, value).catch(error => console.error('Error saving:', error))
	}

	getTask(id) {
		this.#ensureLoaded()
		const todo = this.todos.find(t => t.id === id)
		if (!todo) {
			throw new Error(`Todo with id ${id} not found`)
		}
		return { ...todo }
	}

	getDeletedTask(id) {
		this.#ensureLoaded()
		const todo = this.deleted.find(t => t.id === id)
		if (!todo) {
			throw new Error(`Deleted todo with id ${id} not found`)
		}
		return { ...todo }
	}

	save() {
		this.todos = this.todos.map(sanitizeTask).filter(Boolean)
		this.#persist(this.storageKey, this.todos)
	}

	saveDeleted() {
		this.#persist(this.deletedKey, this.deleted)
	}

	pin(id) {
		this.#ensureLoaded()
		const index = this.pins.findIndex(item => item === id)
		if (index === -1) {
			if (this.pins.length === this.maxPins) {
				this.pins[0] = id
			} else {
				this.pins.unshift(id)
			}
		} else {
			this.pins.splice(index, 1)
		}
		this.#persist(this.pinsKey, this.pins)
	}

	create({ title, description = '', spotlighted = false, categoryId, notificationsAt = '', durationAt = '', repeatInterval = '' }) {
		this.#ensureLoaded()
		if (!title || title.trim() === '') {
			throw new Error('Title is required')
		}
		const newTodo = sanitizeTask({
			id: this.generateId(),
			title: title.trim(),
			description: description.trim(),
			spotlighted,
			categoryId: categoryId || 'general',
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
			completed: false,
			removed: false,
			date: null,
			notificationsAt: '10:30',
			durationAt: '10:30',
			repeatInterval: ''
		})
		this.todos.push(newTodo)
		this.save()
		return newTodo
	}

	handleRepeating(todo) {
		const currentTrigger = new Date(todo.notification.triggerAt)

		if (todo.notification.repeatInterval === 'daily') {
			currentTrigger.setDate(currentTrigger.getDate() + 1)
			todo.notification.triggerAt = currentTrigger.toISOString()
		} else if (todo.notification.repeatInterval === 'weekly') {
			currentTrigger.setDate(currentTrigger.getDate() + 7)
			todo.notification.triggerAt = currentTrigger.toISOString()
		} else {
			todo.notification.triggerAt = null
		}
		return todo
	}

	delete(id) {
		this.#ensureLoaded()
		const index = this.todos.findIndex(item => item.id === id)
		if (index === -1) {
			throw new Error(`Todo with id ${id} not found`)
		}
		const removed = sanitizeTask({
			...this.todos.splice(index, 1)[0],
			removed: true,
			removedAt: new Date().toISOString()
		})
		this.deleted.push(removed)
		this.save()
		this.saveDeleted()
		return removed
	}

	restore(id) {
		this.#ensureLoaded()
		const index = this.deleted.findIndex(item => item.id === id)
		if (index === -1) {
			throw new Error(`Deleted todo with id ${id} not found`)
		}
		const restored = sanitizeTask({
			...this.deleted.splice(index, 1)[0],
			removed: false
		})
		delete restored.removedAt
		this.todos.push(restored)
		this.save()
		this.saveDeleted()
		return restored
	}

	update(item) {
		this.#ensureLoaded()
		const { id } = item
		const todo = this.todos.find(t => t.id === id)
		if (!todo) {
			throw new Error(`Todo with id ${id} not found`)
		}

		['title', 'description', 'categoryId', 'spotlighted', 'completed', 'removed', 'date', 'notificationsAt', 'durationAt', 'repeatInterval'].forEach((key) => {
			if (item[key] !== undefined) {
				if (typeof item[key] === 'boolean') {
					todo[key] = item[key]
				} else if (typeof item[key] === 'string') {
					todo[key] = item[key].trim()
				} else {
					todo[key] = item[key]
				}
			}
		})

		todo.updatedAt = new Date().toISOString()
		this.save()
		return sanitizeTask(todo)
	}

	search(query, useDeleted = false) {
		const source = useDeleted ? this.deleted : this.todos
		const clone = todo => ({ ...todo })
		if (!query || query.trim() === '') {
			return useDeleted ? this.deleted.map(clone) : this.todos.map(clone)
		}
		const searchTerm = query.trim().toLowerCase()
		return source
			.filter(todo =>
				todo.title.toLowerCase().includes(searchTerm) ||
				todo.description.toLowerCase().includes(searchTerm)
			)
			.map(clone)
	}

	taskMatches(task, { status = 'Any spaces', folder = null } = {}) {
		if (status === 'Completed' && !task.completed) return false
		if (status === 'Incomplete' && task.completed) return false
		if (status === 'Spotlighted' && !task.spotlighted) return false
		if (status === 'Repeats' && (!task.repeatInterval || task.repeatInterval === '' || task.repeatInterval === 'Never')) return false
		if (folder && folder !== 'Any folder' && task.categoryId !== folder) return false
		return true
	}

	getTasks({ status = 'Any spaces', folder = null } = {}) {
		if (status === 'Removed') {
			return this.getDeletedTasks()
		}

		return this.todos
			.filter(todo => this.taskMatches(todo, { status, folder }))
			.map(todo => ({ ...todo }))
	}

	getDeletedTasks() {
		return this.deleted.map(todo => ({ ...todo }))
	}

	getByStatus(completed) {
		return this.todos.filter(todo => todo.completed === Boolean(completed)).map(todo => ({ ...todo }))
	}

	getByCategory(category) {
		return this.todos.filter(todo => todo.category === category).map(todo => ({ ...todo }))
	}

	getByPeriod(period) {

	}
}
