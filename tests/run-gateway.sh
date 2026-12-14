#!/usr/bin/env bash
set -euo pipefail
plugin_root=$(cd "$(dirname "$0")/.." && pwd)
newapi=$(realpath "${1:?Pass the path to the upstream New API executable}")
sandbox=$(mktemp -d "${TMPDIR:-/var/tmp}/apimaster-plugin-runtime.XXXXXX")
mkdir "$sandbox/logs"
install -m 600 /dev/null "$sandbox/admin.jsonl"
printf '%s\n' '127.0.0.1 localhost' '93.184.216.34 apimaster.ai api.apimaster.ai api.romaapi.com' > "$sandbox/hosts"
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj '/CN=apimaster.ai' \
  -addext 'subjectAltName=DNS:apimaster.ai,DNS:api.apimaster.ai,DNS:api.romaapi.com' -keyout "$sandbox/tls.key" -out "$sandbox/tls.crt" >/dev/null 2>&1
printf 'Gateway fixture logs at %s\n' "$sandbox"
cd "$sandbox"
unshare --net --mount --fork bash -c '
set -eu
ip link set lo up
ip addr add 93.184.216.34/32 dev lo
mount --bind "$PWD/hosts" /etc/hosts
env -i APIMASTER_ADMIN_ERROR_LOG="$PWD/admin.jsonl" APIMASTER_DISABLE_LEGACY_ROUTES="$4" PATH=/usr/local/bin:/usr/bin:/bin SSL_CERT_FILE="$PWD/tls.crt" SQLITE_PATH="$PWD/runtime.db" TEST_ORIGIN="$3" PLUGIN_ROOT="$1" NEW_API="$2" python3 "$1/tests/gateway.py"
' shell "$plugin_root" "$newapi" "${2:-https://apimaster.ai}" "${3:-0}"
