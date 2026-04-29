JWT_SECRET = ENV.fetch("JWT_SECRET", "dev_secret_key_only_change_in_production")
JWT_EXPIRY  = 24 * 60 * 60  # 24 hours in seconds