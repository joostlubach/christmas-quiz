default:
    @just --list

# Install dependencies for all workspaces
install:
    npm install

# Run the API and web app together for local dev, over HTTPS
dev:
    @[ -f web/.cert/cert.pem ] || just cert
    npm run dev

# (Re)make the dev server's HTTPS certificate, e.g. after the LAN address changed
cert:
    tools/make-cert.sh

# Build both workspaces for production
build:
    npm run build

# Make script.pdf from script.md, to read from on the night
script-pdf:
    tools/make-script-pdf.py
