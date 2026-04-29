class AddColumnsToChecklists < ActiveRecord::Migration[8.1]
  def change
    add_column :checklists, :user_id, :integer, null: false, default: 0
    add_column :checklists, :items,   :text,    null: false, default: "[]"
    add_index  :checklists, :user_id
  end
end