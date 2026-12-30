export default function(state) {
	let timerId = null
	let action = null
	const icons = {
		negative: 'error',
		warning: 'warn',
		positive: 'success'
	}

	Object.assign(state, {
		icon: '',
		text: '',
		type: '',
	})

	const hide = () => {
		clearTimeout(timerId)
		action = null
		state.text = ''
		state.type = ''
		state.icon = ''
	}

	const show = (options) => {
		action = options.action
		clearTimeout(timerId)
		if (options.type) {
			options.icon = icons[options.type]
			this.els.toast.dataset.type = options.type
			timerId = setTimeout(hide, 4000)
		}
		Object.assign(state, options)
	}

	const click = () => {
		action?.()
		if (timerId) hide()
	}


	return {
		show,
		hide,
		click,
	}
}