class AddColumnsToRecords < ActiveRecord::Migration[7.0]
  def change
    add_column :records, :user_id,       :integer, null: false, default: 0
    add_column :records, :date,          :date
    add_column :records, :serial_number, :string
    add_column :records, :equipment_id,  :string
    add_column :records, :issue,         :string
    add_column :records, :status,        :string, default: "Open"
    add_column :records, :priority,      :string, default: "Medium"
    add_column :records, :assigned_to,   :string
    add_column :records, :fixed,         :string, default: "Not Fixed"
    add_column :records, :comment,       :string
  end
end