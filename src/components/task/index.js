import { prototy } from '@/prototy.js'
import { api } from '../../utils/api.js'
import './index.css'
import template from './index.html?raw'

export async function createTask(element, id) {
	// const task = api.task.getCurrent()
	const app = prototy({
		root: element,
		state: {
			task: {
				id: '',
				title: '',
				spotlighted: false,
				description: '',
				categoryId: '',
				notificationsAt: '',
				durationAt: '',
				repeatInterval: ''
			},
			hasChanges: false
		},
		params: {
			maxlengthName: 35,
			currentTitle: ''
		},
		computed: {
			category() {
				return api.categories.getTitle(this.state.task.categoryId || 'general')
			},
			date() {
				return `${new Date(this.state.task.date).toLocaleDateString('ru-RU') || 'No Date'} ${this.state.task.notificationsAt || ''} ${this.state.task.repeatInterval || ''}`
			}
		},
		methods: {
			save() {
				const trimmed = this.state.task.title?.trim()
				const isNew = !this.state.task.id
				if (isNew) {
					this.params.currentTitle = trimmed
					const task = api.task.create(this.state.task)
					console.log(task)
					if (task) {
						eventBus.emit('task:add', { data: task })
					}
				} else {
					const task = api.task.create(this.state.task)
					if (task) {
						//
					}
				}
				this.methods.close()
			},
			blur() {
				const trimmed = this.state.task.title?.trim()
				if (!trimmed) {
					this.state.task.title = this.params.currentTitle
				}
			},
			focus() {
				this.params.currentTitle = this.state.task.title?.trim()
			},
			keydown(event) {
				if (event.key === 'Enter') {
					event.preventDefault()
					event.target.blur()
				}
			},
			close() {
				eventBus.emit('navigation:main')
			}
		},
		created() {
			if (id) {
				this.state.task = api.task.getTask(id)
			}

			eventBus.on('update:task', (v) => {
				if (v?.data) {
					const task = this.state.task
					if (v.data.date) {
						task.date = v.data.date
						task.notificationsAt = v.data.notifications.h + ':' + v.data.notifications.m
						task.durationAt = v.data.duration.h + ':' + v.data.duration.m
						task.repeatInterval = v.data.repeats === 'Never' ? '' : v.data.repeats
					} else {
						task.date = ''
						task.notificationsAt = ''
						task.durationAt = ''
						task.repeatInterval = ''
					}
					// save
				}
			})
			this.root.innerHTML = template
		}
	})
}