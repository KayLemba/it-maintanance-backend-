module Api
  module V1
    class ChecklistController < ApplicationController

      # ── GET /api/v1/checklist ───────────────────────────────────────────────
      # Returns user's checklist, creating with defaults if it doesn't exist yet
      def show
        checklist = find_or_create_checklist
        render json: checklist.items
      end

      # ── PATCH /api/v1/checklist ─────────────────────────────────────────────
      # Saves the full items array
      def update
        unless params[:items].is_a?(Array)
          return render json: { error: "items must be an array" }, status: :unprocessable_entity
        end

        checklist = find_or_create_checklist
        if checklist.update(items: params[:items])
          render json: checklist.items
        else
          render json: { errors: checklist.errors.full_messages }, status: :unprocessable_entity
        end
      end

      # ── POST /api/v1/checklist/reset ────────────────────────────────────────
      # Clears all done flags, keeping the task list intact
      def reset
        checklist = find_or_create_checklist
        reset_items = checklist.items.map { |item| item.merge("done" => false) }

        if checklist.update(items: reset_items)
          render json: checklist.items
        else
          render json: { errors: checklist.errors.full_messages }, status: :unprocessable_entity
        end
      end

      private

      def find_or_create_checklist
        current_user.checklist || current_user.create_checklist!(items: Checklist::DEFAULT_ITEMS)
      end
    end
  end
end
