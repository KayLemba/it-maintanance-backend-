module Api
  module V1
    class RecordsController < ApplicationController
      wrap_parameters false

      # GET /api/v1/records
      def index
        records = if current_user.admin? || current_user.viewer?
          Record.all.order(created_at: :desc).includes(:user)
        else
          current_user.records.order(created_at: :desc)
        end
        render json: records
      end

      # GET /api/v1/records/stats
      def stats
        scope = (current_user.admin? || current_user.viewer?) ? Record.all : current_user.records
        render json: {
          total:       scope.count,
          open:        scope.where(status: "Open").count,
          in_progress: scope.where(status: "In Progress").count,
          closed:      scope.where(status: "Closed").count,
          fixed:       scope.where(fixed: "Fixed").count,
          not_fixed:   scope.where(fixed: "Not Fixed").count,
          high:        scope.where(priority: "High").count,
          medium:      scope.where(priority: "Medium").count,
          low:         scope.where(priority: "Low").count
        }
      end

      # POST /api/v1/records
      def create
        record = current_user.records.build(record_params)
        if record.save
          render json: record, status: :created
        else
          render json: { errors: record.errors.full_messages }, status: :unprocessable_entity
        end
      end

      # PUT /api/v1/records/:id
      def update
        record = find_record
        return unless record
        if record.update(record_params)
          render json: record
        else
          render json: { errors: record.errors.full_messages }, status: :unprocessable_entity
        end
      end

      # DELETE /api/v1/records/:id
      def destroy
        record = find_record
        return unless record
        record.destroy
        render json: { message: "Record deleted" }
      end

      private

      def record_params
        params.permit(
          :date, :serial_number, :equipment_id, :issue,
          :status, :priority, :assigned_to, :fixed, :comment
        )
      end

      def find_record
        record = Record.find_by(id: params[:id])
        unless record
          render_not_found("Record not found")
          return nil
        end
        unless current_user.admin? || record.user_id == current_user.id
          render_forbidden("You are not authorised to modify this record")
          return nil
        end
        record
      end
    end
  end
end