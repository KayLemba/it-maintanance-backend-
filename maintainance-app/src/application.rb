require_relative "boot"
require "rails"
require "active_model/railtie"
require "active_record/railtie"
require "action_controller/railtie"

Bundler.require(*Rails.groups)

module ItTrackerApi
  class Application < Rails::Application
    config.load_defaults 7.1

    # API-only mode — no views, sessions, or cookies
    config.api_only = true

    # Allow requests from the React frontend
    config.middleware.insert_before 0, Rack::Cors do
      allow do
        origins ENV.fetch("CLIENT_URL", "http://localhost:3000")
        resource "*",
          headers: :any,
          methods: [:get, :post, :put, :patch, :delete, :options, :head],
          expose:  ["Authorization"]
      end
    end
  end
end
