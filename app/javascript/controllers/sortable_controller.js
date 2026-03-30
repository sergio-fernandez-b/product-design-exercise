import { Controller } from "@hotwired/stimulus"
import Sortable from "sortablejs"

export default class extends Controller {
  static values = { url: String }

  connect() {
    this.sortable = Sortable.create(this.element, {
      handle: ".bookmark-sortable-handle",
      draggable: ".bookmark-sortable-item",
      animation: 150,
      onEnd: (evt) => {
        if (evt.oldIndex === evt.newIndex) return
        this.persistOrder()
      }
    })
  }

  disconnect() {
    this.sortable?.destroy()
  }

  async persistOrder() {
    const ids = [...this.element.querySelectorAll(".bookmark-sortable-item")].map(
      (el) => el.dataset.bookmarkId
    )

    const response = await fetch(this.urlValue, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-CSRF-Token": document.querySelector('meta[name="csrf-token"]').content
      },
      body: JSON.stringify({ bookmark_ids: ids })
    })

    if (!response.ok) {
      window.location.reload()
      return
    }

    this.refreshPositionLabels()
  }

  refreshPositionLabels() {
    this.element.querySelectorAll(".bookmark-sortable-item").forEach((row, index) => {
      const label = row.querySelector(".bookmark-position-label")
      if (label) label.textContent = `${index + 1}.`
    })
  }
}
