class ApplicationController < ActionController::API
  # Call authenticate_user! in any controller that needs auth
  before_action :authenticate_user!

  private

  def authenticate_user!
    token = extract_token
    return render_unauthorized("Missing token") unless token

    payload = decode_token(token)
    return render_unauthorized("Invalid or expired token") unless payload

    @current_user = User.find_by(id: payload["user_id"])
    return render_unauthorized("User not found") unless @current_user
  end

  def current_user
    @current_user
  end

  def admin_only!
    render json: { error: "Admin access required" }, status: :forbidden unless current_user&.admin?
  end

  def extract_token
    header = request.headers["Authorization"]
    return nil unless header&.start_with?("Bearer ")
    header.split(" ").last
  end

  def decode_token(token)
    decoded = JWT.decode(token, JWT_SECRET, true, algorithm: "HS256")
    decoded.first
  rescue JWT::ExpiredSignature
    nil
  rescue JWT::DecodeError
    nil
  end

  def render_unauthorized(message = "Unauthorized")
    render json: { error: message }, status: :unauthorized
  end

  def render_not_found(message = "Not found")
    render json: { error: message }, status: :not_found
  end

  def render_forbidden(message = "Forbidden")
    render json: { error: message }, status: :forbidden
  end
end
