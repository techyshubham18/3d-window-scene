class WindowManager {
	#windows;
	#count;
	#id;
	#winData;
	#onShapeChange;
	#onWindowsChange;

	constructor() {
		let self = this;

		// listen for changes made to localStorage from other tabs/windows
		addEventListener("storage", (e) => {
			if (e.key === "windows") {
				let updated = JSON.parse(e.newValue);
				let changed = self.#checkIfChanged(self.#windows, updated);
				self.#windows = updated;

				if (changed && self.#onWindowsChange) {
					self.#onWindowsChange();
				}
			}
		});

		// when this window closes, remove it from the shared list
		window.addEventListener("beforeunload", () => {
			let idx = self.getIndexById(self.#id);
			self.#windows.splice(idx, 1);
			self.#saveToStorage();
		});
	}

	// compare old and new window arrays to see if anything changed
	#checkIfChanged(oldList, newList) {
		if (oldList.length !== newList.length) return true;

		for (let i = 0; i < oldList.length; i++) {
			if (oldList[i].id !== newList[i].id) return true;
		}

		return false;
	}

	// call this once to register the current window
	init(metadata) {
		this.#windows = JSON.parse(localStorage.getItem("windows")) || [];
		this.#count = parseInt(localStorage.getItem("count")) || 0;
		this.#count++;

		this.#id = this.#count;
		let shape = this.getCurrentShape();

		this.#winData = { id: this.#id, shape: shape, metadata: metadata };
		this.#windows.push(this.#winData);

		localStorage.setItem("count", this.#count);
		this.#saveToStorage();
	}

	getCurrentShape() {
		return {
			x: window.screenLeft,
			y: window.screenTop,
			w: window.innerWidth,
			h: window.innerHeight
		};
	}

	getIndexById(id) {
		for (let i = 0; i < this.#windows.length; i++) {
			if (this.#windows[i].id === id) return i;
		}
		return -1;
	}

	#saveToStorage() {
		localStorage.setItem("windows", JSON.stringify(this.#windows));
	}

	// called every frame to detect if this window moved or resized
	update() {
		let shape = this.getCurrentShape();
		let prev = this.#winData.shape;

		let moved = shape.x !== prev.x || shape.y !== prev.y || shape.w !== prev.w || shape.h !== prev.h;

		if (moved) {
			this.#winData.shape = shape;
			let idx = this.getIndexById(this.#id);
			this.#windows[idx].shape = shape;

			if (this.#onShapeChange) this.#onShapeChange();
			this.#saveToStorage();
		}
	}

	setWinShapeChangeCallback(fn) { this.#onShapeChange = fn; }
	setWinChangeCallback(fn) { this.#onWindowsChange = fn; }
	getWindows() { return this.#windows; }
	getThisWindowData() { return this.#winData; }
	getThisWindowID() { return this.#id; }
}

export default WindowManager;
