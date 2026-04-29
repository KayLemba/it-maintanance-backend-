# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_04_27_145249) do
  create_table "checklists", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.text "items", default: "[]", null: false
    t.datetime "updated_at", null: false
    t.integer "user_id", default: 0, null: false
    t.index ["user_id"], name: "index_checklists_on_user_id"
  end

  create_table "records", force: :cascade do |t|
    t.string "assigned_to"
    t.datetime "closed_at"
    t.string "comment"
    t.datetime "created_at", null: false
    t.date "date"
    t.string "equipment_id"
    t.string "fixed", default: "Not Fixed"
    t.string "issue"
    t.string "priority", default: "Medium"
    t.string "serial_number"
    t.string "status", default: "Open"
    t.datetime "updated_at", null: false
    t.integer "user_id", default: 0, null: false
  end

  create_table "users", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "email"
    t.string "name"
    t.string "password_digest"
    t.string "role"
    t.datetime "updated_at", null: false
  end
end
