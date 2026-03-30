import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["view", "editor", "input", "titleText", "error"]
  static values = { url: String }

  edit(event) {
    event.preventDefault()
    this.snapshot = this.inputTarget.value
    this.clearError()
    this.viewTarget.classList.add("d-none")
    this.editorTarget.classList.remove("d-none")
    this.inputTarget.focus()
    this.inputTarget.select()
  }

  keydown(event) {
    if (event.key === "Enter") {
      event.preventDefault()
      this.save()
    }
    if (event.key === "Escape") {
      event.preventDefault()
      this.cancel()
    }
  }

  cancel() {
    this.inputTarget.value = this.snapshot
    this.clearError()
    this.hideEditor()
  }

  async save() {
    if (!this.hasEditorTarget || this.editorTarget.classList.contains("d-none")) return

    this.clearError()

    const name = this.inputTarget.value
    const response = await fetch(this.urlValue, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-CSRF-Token": document.querySelector('meta[name="csrf-token"]').content
      },
      body: JSON.stringify({ bookmark: { name } })
    })

    if (!response.ok) {
      if (response.status === 422) {
        const data = await response.json().catch(() => ({}))
        const message =
          (data.errors && data.errors[0]) || "That name is already taken."
        this.showError(message)
      }
      return
    }

    const data = await response.json()
    this.titleTextTarget.textContent = data.display_name
    this.inputTarget.value = data.name ?? ""
    this.hideEditor()
  }

  hideEditor() {
    this.editorTarget.classList.add("d-none")
    this.viewTarget.classList.remove("d-none")
  }

  showError(message) {
    this.inputTarget.classList.add("is-invalid")
    if (this.hasErrorTarget) {
      this.errorTarget.textContent = message
      this.errorTarget.classList.remove("d-none")
    }
  }

  clearError() {
    this.inputTarget.classList.remove("is-invalid")
    if (this.hasErrorTarget) {
      this.errorTarget.textContent = ""
      this.errorTarget.classList.add("d-none")
    }
  }
}
