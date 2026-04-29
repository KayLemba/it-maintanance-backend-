# Creates a default admin user for local development
# Run with: rails db:seed
 
admin = User.find_or_create_by!(email: "admin@example.com") do |u|
  u.name     = "Admin"
  u.password = "password123"
  u.role     = "admin"
end
 
puts "✅ Admin user ready: #{admin.email} / password123"