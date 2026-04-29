class AddClosedAtToRecords < ActiveRecord::Migration[8.1]
  def change
    add_column :records, :closed_at, :datetime
  end
end
