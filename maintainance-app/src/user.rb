class User < ApplicationRecord
  has_secure_password  # Uses bcrypt to hash password into password_digest column

  has_many :records,   dependent: :destroy
  has_one  :checklist, dependent: :destroy

  validates :email,    presence: true, uniqueness: { case_sensitive: false }, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :name,     presence: true
  validates :role,     inclusion: { in: %w[admin technician viewer] }

  before_save { self.email = email.downcase }

  enum role: { technician: "technician", admin: "admin", viewer: "viewer" }

  # Generate a JWT token for this user
  def generate_jwt
    payload = {
      user_id:  id,
      email:    email,
      role:     role,
      exp:      Time.now.to_i + JWT_EXPIRY
    }
    JWT.encode(payload, JWT_SECRET, "HS256")
  end

  # Safe user data to send to the frontend (no password_digest)
  def as_json(options = {})
    super(options.merge(except: [:password_digest])).tap do |h|
      h["created_at"] = created_at&.iso8601
    end
  end
end
