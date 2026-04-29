class User < ApplicationRecord
  has_secure_password

  has_many :records,   dependent: :destroy
  has_one  :checklist, dependent: :destroy

  validates :email, presence: true,
                    uniqueness: { case_sensitive: false },
                    format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :name, presence: true
  validates :role, inclusion: { in: %w[admin technician viewer] }

  before_save { self.email = email.downcase }

  def admin?
    role == "admin"
  end

  def viewer?
    role == "viewer"
  end

   def technician?
    role == "technician"
  end

  def generate_jwt
    payload = {
      user_id: id,
      email:   email,
      role:    role,
      exp:     Time.now.to_i + JWT_EXPIRY
    }
    JWT.encode(payload, JWT_SECRET, "HS256")
  end

  def as_json(options = {})
    super(options.merge(except: [:password_digest])).tap do |h|
      h["created_at"] = created_at&.iso8601
    end
  end
end