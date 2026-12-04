#!/usr/bin/env bash
# Sends token requests with made-up client credentials to public OAuth endpoints and prints what comes back.
# Nothing here uses an account or a real client. It only shows how each provider's endpoint answers a bad client.
for spec in \
 "github|https://github.com/login/oauth/access_token|client_id=dummy&client_secret=dummy&code=x" \
 "slack|https://slack.com/api/oauth.v2.access|client_id=dummy&client_secret=dummy&code=x" \
 "google|https://oauth2.googleapis.com/token|client_id=dummy&client_secret=dummy&code=x&grant_type=authorization_code&redirect_uri=https://example.com/cb" \
 "linkedin|https://www.linkedin.com/oauth/v2/accessToken|grant_type=authorization_code&code=x&client_id=dummy&client_secret=dummy&redirect_uri=https://example.com/cb"; do
  IFS='|' read -r name url data <<<"$spec"
  printf '%s: ' "$name"; curl -s -m 15 -X POST -H 'Accept: application/json' -d "$data" -w ' [HTTP %{http_code}]\n' "$url"
done
printf 'notion: '; curl -s -m 15 -X POST -u dummy:dummy -H 'Content-Type: application/json' -d '{"grant_type":"authorization_code","code":"x","redirect_uri":"https://example.com/cb"}' -w ' [HTTP %{http_code}]\n' https://api.notion.com/v1/oauth/token
