#!/bin/sh
# Makes a locally trusted HTTPS certificate for the dev server with mkcert,
# for this Mac's names and current LAN address. Rerun when the address changes.
set -e
dir="$(dirname "$0")/../web/.cert"
mkdir -p "$dir"
mkcert -install
mkcert -cert-file "$dir/cert.pem" -key-file "$dir/key.pem" \
  localhost 127.0.0.1 ::1 "$(scutil --get LocalHostName).local" $(ipconfig getifaddr en0)
