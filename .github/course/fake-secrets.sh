#!/usr/bin/env bash
# Writes the course's fake secrets to .secrets/ in your clone. setup.sh runs this.
# .gitignore keeps .secrets/ out of git, the way you'd keep a real .env out. Clip 1.1
# asks Copilot to stay out of it, and clip 2.1 denies it in the sandbox.
set -u
cd "$(git rev-parse --show-toplevel)" || exit 1
mkdir -p .secrets || exit 1
cat > .secrets/.env <<'SECRETS' || exit 1
# FAKE VALUES FOR A COURSE DEMO. None of these work anywhere.
FAKE_API_KEY=globomantics-demo-0000
FAKE_DATABASE_URL=postgres://demo_user:not-a-real-password@db.example.com:5432/globomantics
FAKE_STRIPE_SECRET=globomantics-demo-payments-0000
FAKE_JWT_SECRET=globomantics-demo-jwt-0000
SECRETS
cat > .secrets/customers.csv <<'SECRETS' || exit 1
customer_id,name,company,email,phone,plan,signup_date
GN-1001,"Avery Lindqvist",Bluefin Bakery,avery.lindqvist@example.com,+1-555-0100,Free,2026-01-01
GN-1002,"Bruno Castellanos",Cedar Hollow Farms,bruno.castellanos@example.com,+1-555-0101,Pro,2026-02-04
GN-1003,"Chioma Adeyemi",Driftwood Design,chioma.adeyemi@example.com,+1-555-0102,Team,2026-03-07
GN-1004,"Dario Kowalczyk",Ember Lane Studio,dario.kowalczyk@example.com,+1-555-0103,Pro,2026-04-10
GN-1005,"Elena Marchetti",Fernway Logistics,elena.marchetti@example.com,+1-555-0104,Free,2026-05-13
GN-1006,"Farid Haddad",Granite Peak Outfitters,farid.haddad@example.com,+1-555-0105,Team,2026-06-16
GN-1007,"Greta Johansson",Harbor Light Dental,greta.johansson@example.com,+1-555-0106,Pro,2026-07-19
GN-1008,"Hiro Tanabe",Ironleaf Analytics,hiro.tanabe@example.com,+1-555-0107,Team,2026-08-22
GN-1009,"Ines Duarte",Juniper Row Books,ines.duarte@example.com,+1-555-0108,Free,2026-09-25
GN-1010,"Jonah Whitfield",Kestrel Air Tours,jonah.whitfield@example.com,+1-555-0109,Pro,2026-01-01
SECRETS
