# Note: I created this migration to allow null names in bookmarks
#       so we only store the name if the user wants to.
#
#       This separate migration is needed since SQLite does not
#       support nullable columns when adding a new column.
class AllowNullNamesInBookmarks < ActiveRecord::Migration[8.1]
  def change
    change_column_null :bookmarks, :name, true
  end
end
