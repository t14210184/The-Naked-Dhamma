# Isolated OpenCode env: no global config, no keys, free model only.
S=${SCRATCH:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}; export SCRATCH=$S
export HOME=$S/muse/home XDG_CONFIG_HOME=$S/muse/home/.config XDG_DATA_HOME=$S/muse/home/.local/share XDG_CACHE_HOME=$S/muse/home/.cache XDG_STATE_HOME=$S/muse/home/.local/state
export OPENCODE_CONFIG=$S/muse/opencode.json OPENCODE_DISABLE_AUTOUPDATE=1 OPENCODE_DISABLE_SHARE=1 OPENCODE_DISABLE_LSP_DOWNLOAD=1 OPENCODE_DISABLE_DEFAULT_PLUGINS=1
unset ANTHROPIC_BASE_URL ANTHROPIC_API_KEY ANTHROPIC_AUTH_TOKEN OPENAI_API_KEY GEMINI_API_KEY GOOGLE_API_KEY CLAUDE_CODE_OAUTH_TOKEN GH_TOKEN GITHUB_TOKEN
export PATH=$S/muse/oc/node_modules/.bin:$PATH
