class Record < ApplicationRecord
  belongs_to :user

  validates :issue,    presence: true
  validates :status,   inclusion: { in: ["Open", "In Progress", "Closed"] }
  validates :priority, inclusion: { in: %w[Low Medium High] }
  validates :fixed,    inclusion: { in: ["Fixed", "Not Fixed"] }

  before_save :set_closed_at

  def as_json(options = {})
    super(options).tap do |h|
      h["createdAt"] = created_at&.iso8601
      h["closedAt"]  = closed_at&.iso8601
    end
  end

  private

  def set_closed_at
    if status == "Closed" && closed_at.nil?
      self.closed_at = Time.current
    elsif status != "Closed"
      self.closed_at = nil
    end
  end
end