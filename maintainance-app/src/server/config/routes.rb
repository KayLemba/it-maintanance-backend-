Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do

      # Auth
      post   "auth/signup",         to: "auth#signup"
      post   "auth/login",          to: "auth#login"
      get    "auth/me",             to: "auth#me"
      patch  "auth/me",             to: "auth#update_me"
      get    "auth/users",          to: "auth#users"
      patch  "auth/users/:id/role", to: "auth#update_role"

      # Records — stats MUST be before :id or Rails matches "stats" as an id
      get    "records/stats",       to: "records#stats"
      get    "records",             to: "records#index"
      post   "records",             to: "records#create"
      put    "records/:id",         to: "records#update"
      delete "records/:id",         to: "records#destroy"

      # Checklist
      get    "checklist",           to: "checklist#show"
      patch  "checklist",           to: "checklist#update"
      post   "checklist/reset",     to: "checklist#reset"

    end
  end

  get "/health", to: proc { [200, {}, [{ status: "ok" }.to_json]] }
end