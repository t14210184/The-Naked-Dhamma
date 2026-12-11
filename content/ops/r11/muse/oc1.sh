#!/bin/bash
# Run opencode with a whitelist-only environment (env -i). No cloud creds, no keys.
S=${SCRATCH:-$(cd "$(dirname "$0")/.." && pwd)}; export SCRATCH=$S
H=$S/muse/home
CFG=${OCCFG:-$S/muse/opencode.json}
exec env -i PATH=$S/muse/oc/node_modules/.bin:/usr/local/bin:/usr/bin:/bin HOME=$H TERM=dumb LANG=C.UTF-8 \
  XDG_CONFIG_HOME=$H/.config XDG_DATA_HOME=$H/.local/share XDG_CACHE_HOME=$H/.cache XDG_STATE_HOME=$H/.local/state \
  OPENCODE_CONFIG=$CFG OPENCODE_DISABLE_AUTOUPDATE=1 OPENCODE_DISABLE_SHARE=1 \
  OPENCODE_DISABLE_LSP_DOWNLOAD=1 OPENCODE_DISABLE_DEFAULT_PLUGINS=1 OPENCODE_DISABLE_MODELS_FETCH= \
  HTTPS_PROXY="$HTTPS_PROXY" HTTP_PROXY="$HTTP_PROXY" https_proxy="$https_proxy" http_proxy="$http_proxy" NO_PROXY="$NO_PROXY" no_proxy="$no_proxy" \
  NODE_EXTRA_CA_CERTS="${CA_BUNDLE:-/etc/ssl/certs/ca-certificates.crt}" SSL_CERT_FILE="${CA_BUNDLE:-/etc/ssl/certs/ca-certificates.crt}" \
  opencode "$@"
