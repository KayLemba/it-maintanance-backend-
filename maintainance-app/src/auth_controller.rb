module Api
  module V1
    class AuthController < ApplicationController
      # Skip JWT auth for signup and login — user doesn't have a token yet
      skip_before_action :authenticate_user!, only: [:signup, :login]

      # ── POST /api/v1/auth/signup ────────────────────────────────────────────
      def signup
        user = User.new(
          name:     params[:name],
          email:    params[:email],
          password: params[:password],
          role:     "technician"   # all new users start as technician
        )

        if user.save
          render json: {
            user:  user,
            token: user.generate_jwt
          }, status: :created
        else
          render json: { errors: user.errors.full_messages }, status: :unprocessable_entity
        end
      end

      # ── POST /api/v1/auth/login ─────────────────────────────────────────────
      def login
        user = User.find_by(email: params[:email]&.downcase)

        if user&.authenticate(params[:password])
          render json: {
            user:  user,
            token: user.generate_jwt
          }
        else
          render json: { error: "Invalid email or password" }, status: :unauthorized
        end
      end

      # ── GET /api/v1/auth/me ─────────────────────────────────────────────────
      def me
        render json: current_user
      end

      # ── PATCH /api/v1/auth/me ───────────────────────────────────────────────
      def update_me
        if current_user.update(name: params[:name])
          render json: current_user
        else
          render json: { errors: current_user.errors.full_messages }, status: :unprocessable_entity
        end
      end

      # ── GET /api/v1/auth/users (admin only) ────────────────────────────────
      def users
        admin_only!
        render json: User.order(:created_at).as_json(except: :password_digest)
      end

      # ── PATCH /api/v1/auth/users/:id/role (admin only) ─────────────────────
      def update_role
        admin_only!

        user = User.find_by(id: params[:id])
        return render_not_found("User not found") unless user

        # Prevent admin demoting themselves
        if user.id == current_user.id && params[:role] == "technician"
          return render json: { error: "You cannot remove your own admin role" }, status: :unprocessable_entity
        end

        unless %w[admin technician].include?(params[:role])
          return render json: { error: "Role must be admin or technician" }, status: :unprocessable_entity
        end

        if user.update(role: params[:role])
          render json: user
        else
          render json: { errors: user.errors.full_messages }, status: :unprocessable_entity
        end
      end
    end
  end
end
