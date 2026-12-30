import { generateId } from './generateId.js'
import { storage } from './storage.js'
import { sanitizeCategoryData } from './schema.js'

export default class Service {
	#ready = null

	constructor() {
		this.storageKey = 'rayDoCategories'
		this.data = []
		this.categories = new Map()
		this.generateId = generateId
		this.limit = 5
		this.loaded = false
	}

	async init() {
		return (this.#ready ??= this.#load())
	}

	async #load() {
		try {
			this.data = sanitizeCategoryData(await this.load())
		} catch (error) {
			console.error('Error loading categories:', error)
			this.data = createDefaultData()
		} finally {
			this.rebuildCategories()
			this.loaded = true
		}
	}

	async load() {
		const data = await storage.get(this.storageKey)
		if (Array.isArray(data) && data.length) {
			return data
		}
		return createDefaultData()
	}

	#ensureLoaded() {
		if (!this.loaded) {
			throw new Error('CategoryService is not initialized')
		}
	}

	rebuildCategories() {
		this.categories.clear()
		this.data.forEach(folder => folder.categories.forEach(category => this.categories.set(category.id, category)))
	}

	save() {
		this.rebuildCategories()
		this.data = sanitizeCategoryData(this.data)
		storage.set(this.storageKey, this.data).catch(error => console.error('Error saving:', error))
	}

	renameFolder(folderId, name) {
		this.#ensureLoaded()
		if (folderId === 'inbox') {
			throw new Error(`System folder`)
		}
		const folder = this.data.find(f => f.id === folderId)
		if (!folder) {
			throw new Error(`Folder not found`)
		}
		folder.title = name
		this.save()
		return folder
	}

	renameCategory(categoryId, name) {
		this.#ensureLoaded()
		if (categoryId === 'general') {
			throw new Error(`System category`)
		}
		const category = this.categories.get(categoryId)
		if (!category) {
			throw new Error(`Category not found`)
		}
		category.title = name
		this.save()
		return category
	}

	mergeCategories(fromCategoryId, toCategoryId) {
		this.#ensureLoaded()
		const fromCategory = this.categories.get(fromCategoryId)
		const toCategory = this.categories.get(toCategoryId)
		if (!fromCategory || !toCategoryId) {
			throw new Error(`Category not found`)
		}
		toCategory.count += fromCategory.count
		fromCategory.count = 0
		this.save()
		return toCategory
	}

	addFolder(name) {
		this.#ensureLoaded()
		if (this.data.length >= this.limit) {
			throw new Error(`Maximum folder limit reached (${this.limit})`)
		}

		const newFolder = {
			id: this.generateId(),
			title: name,
			categories: []
		}

		this.data.push(newFolder)
		this.save()
		return JSON.parse(JSON.stringify(newFolder))
	}

	addCategory(name, folderId) {
		this.#ensureLoaded()
		const folder = this.data.find(f => f.id === folderId)
		if (!folder) {
			throw new Error(`Folder visual not found`)
		}

		if (folder.categories.length >= this.limit) {
			throw new Error(`Maximum category limit reached (${this.limit}) in this folder`)
		}

		const newCategory = {
			id: this.generateId(),
			title: name,
			count: !folder.categories.length ? 0 : 5,
		}

		folder.categories.push(newCategory)
		this.save()
		return JSON.parse(JSON.stringify(newCategory))
	}

	deleteFolder(folderId) {
		this.#ensureLoaded()
		const index = this.data.findIndex(folder => folder.id === folderId)
		if (index === -1) {
			throw new Error(`Folder not found`)
		}
		if (index === 0) {
			throw new Error(`System folder`)
		}
		if (this.data[index].categories.length > 0) {
			throw new Error(`Cannot delete folder: it contains categories`)
		}
		this.data.splice(index, 1)
		this.save()
		return { success: true }
	}

	deleteCategory(categoryId) {
		this.#ensureLoaded()
		const category = this.categories.get(categoryId)
		if (!category) {
			throw new Error(`Category not found`)
		}
		if (category.id === 'general') {
			throw new Error(`System category`)
		}
		for (const folder of this.data) {
			const cIndex = folder.categories.findIndex(c => c.id === categoryId)
			if (cIndex !== -1) {
				folder.categories.splice(cIndex, 1)
				break
			}
		}
		this.save()
		return { success: true }
	}

	incrementCategoryCount(categoryId, value = 1) {
		this.#ensureLoaded()
		const category = this.categories.get(categoryId)
		if (!category) {
			throw new Error(`Category not found`)
		}
		category.count += value
		this.save()
		return category
	}

	decrementCategoryCount(categoryId, value = 1) {
		this.#ensureLoaded()
		const category = this.categories.get(categoryId)
		if (!category) {
			throw new Error(`Category not found`)
		}
		category.count = Math.max(0, category.count - value)
		this.save()
		return category
	}

	getCompleted(categoryId) {
		const category = this.categories.get(categoryId)
		if (!category) {
			throw new Error(`Category not found`)
		}
		return 5
	}

	getAll() {
		return JSON.parse(JSON.stringify(this.data))
	}

	getTitle(categoryId) {
		return this.categories.get(categoryId)?.title || 'unknown'
	}
}

function createDefaultData() {
	return [{ id: 'inbox', title: 'inbox', categories: [{ id: 'general', title: 'general', count: 0 }] }]
}
