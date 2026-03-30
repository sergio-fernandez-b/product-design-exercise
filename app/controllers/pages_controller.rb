class PagesController < ApplicationController
  def home
    @total_posts = Post.count
    @recent_posts = Post.includes(:bookmarks).order(created_at: :desc).limit(3)
    @recent_bookmarks = Bookmark.includes(:bookmarkable).order(created_at: :desc).limit(3)
  end
end
