# Be sure to restart your server when you modify this file.

# Avoid CORS issues when API is called from the frontend app.
# Handle Cross-Origin Resource Sharing (CORS) in order to accept cross-origin Ajax requests.

# Read more: https://github.com/cyu/rack-cors

# The Next.js frontend runs on port 3001 (see frontend/package.json) and calls
# the GraphQL endpoint from the browser for tracklist mutations.
Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    origins "http://localhost:3001", "http://127.0.0.1:3001"

    resource "/graphql",
      headers: :any,
      methods: [ :post, :options ]
  end
end
