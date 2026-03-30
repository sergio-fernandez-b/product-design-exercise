class BookmarksController < ApplicationController
  before_action :set_bookmark, only: [ :update, :destroy ]

  # Display all bookmarks ordered by position
  def index
    @bookmarks = Bookmark.all.order(position: :asc)
  end

  # Update the name of a bookmark
  def update
    @bookmark.name = bookmark_params[:name].presence

    if @bookmark.save
      render json: {
        display_name: @bookmark.display_name,
        name: @bookmark.name
      }
    else
      render json: { errors: @bookmark.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # Reorder the bookmarks
  def reorder
    ids = reorder_params[:bookmark_ids].map(&:to_i).uniq
    bookmarks = Bookmark.where(id: ids)

    if ids.blank? || bookmarks.size != ids.size
      head :unprocessable_entity
      return
    end

    Bookmark.transaction do
      ids.each_with_index do |id, index|
        Bookmark.where(id: id).update_all(position: index + 1)
      end
    end

    head :ok
  end

  # Remove a bookmark
  def destroy
    @bookmark.destroy

    redirect_to bookmarks_path, notice: "Bookmark was successfully removed."
  end

  private

  # Set the bookmark
  def set_bookmark
    @bookmark = Bookmark.find(params[:id])
  end

  # Strong parameters for updating the name of a bookmark
  def bookmark_params
    params.require(:bookmark).permit(:name)
  end

  # Strong parameters for reordering the bookmarks
  def reorder_params
    params.permit(bookmark_ids: [])
  end
end
