class Bookmark < ApplicationRecord
  belongs_to :bookmarkable, polymorphic: true

  # Validations for updating the position of a bookmark
  validates :position, presence: true, numericality: { only_integer: true, greater_than: 0 }
  validates :position, uniqueness: { scope: :bookmarkable_type }
  validates :name, length: { minimum: 3, maximum: 120 }, if: -> { name.present? }
  validates :name, uniqueness: true, allow_blank: true

  before_validation :set_position, on: :create

  def display_name
    name.presence || bookmarkable.title
  end

  private

  def set_position
    self.position = Bookmark.maximum(:position).to_i + 1
  end
end
