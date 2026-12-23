#!/bin/sh
# Puts in GitHub what .github/workflows/release.yml needs to sign, notarize and update Airflow.
# Every value is checked on this Mac first, travels by standard input and is never printed or kept in a file.
set -eu

cd "$(dirname "$0")/../.."
umask 077
work=$(mktemp -d)
keychain="$work/check.keychain-db"
finish() {
    stty echo 2>/dev/null || true
    security delete-keychain "$keychain" 2>/dev/null || true
    rm -rf "$work"
}
trap finish EXIT
trap 'exit 1' INT TERM

fail() {
    echo "setup_release: $1" >&2
    exit 1
}

ask() {
    printf '%s: ' "$1" >&2
    IFS= read -r answer
    printf '%s' "$answer"
}

ask_path() {
    given=$(ask "$1")
    given=$(printf '%s' "$given" | sed -e 's/ *$//' -e "s/^'\(.*\)'\$/\1/" -e 's/^"\(.*\)"$/\1/' -e 's/\\\(.\)/\1/g')
    case "$given" in [~]/*) given="$HOME/${given#??}" ;; esac
    printf '%s' "$given"
}

command -v gh >/dev/null || fail "the GitHub command line, gh, is needed"
gh auth status >/dev/null 2>&1 || fail "run gh auth login first"
repository=$(gh repo view --json nameWithOwner -q .nameWithOwner)
echo "The secrets go to $repository."

store() {
    gh secret set "$1" --repo "$repository"
}

echo
echo "1 of 3. The Developer ID Application certificate, exported from Keychain Access as a .p12"
certificate=$(ask_path "Path of the .p12 (you can drag the file here)")
[ -f "$certificate" ] || fail "there is no file at $certificate"
stty -echo
password=$(ask "Password you gave the .p12")
stty echo
echo
security create-keychain -p check "$keychain"
security unlock-keychain -p check "$keychain"
security import "$certificate" -P "$password" -t cert -f pkcs12 -k "$keychain" >/dev/null 2>&1 \
    || fail "the .p12 does not open with that password"
security find-identity -p codesigning "$keychain" | grep -q "Developer ID Application" \
    || fail "the .p12 has no Developer ID Application certificate with its private key"
base64 -i "$certificate" | store MACOS_CERTIFICATE_P12_BASE64
printf '%s' "$password" | store MACOS_CERTIFICATE_PASSWORD

echo
echo "2 of 3. The App Store Connect API key, which notarizes"
notary=$(ask_path "Path of AuthKey_XXXXXXXXXX.p8")
[ -f "$notary" ] || fail "there is no file at $notary"
identifier=$(basename "$notary" .p8 | sed 's/^AuthKey_//')
issuer=$(ask "Issuer ID")
echo "Asking Apple whether key $identifier works..."
xcrun notarytool history --key "$notary" --key-id "$identifier" --issuer "$issuer" >/dev/null 2>&1 \
    || fail "Apple refused that key; check the Issuer ID and that the file keeps its name"
base64 -i "$notary" | store NOTARY_KEY_P8_BASE64
printf '%s' "$identifier" | store NOTARY_KEY_ID
printf '%s' "$issuer" | store NOTARY_ISSUER_ID

echo
echo "3 of 3. The key that signs updates; it is made now if this Mac has none, and stays in your Keychain"
swift package --package-path clients/macos resolve >/dev/null
generate=clients/macos/.build/artifacts/sparkle/Sparkle/bin/generate_keys
refused="the update key could not be read or saved; allow what the Keychain asks and run this again"
published=tools/packaging/update-key.pub
if [ -f "$published" ]; then
    "$generate" --account airflow -p > "$work/public" 2>/dev/null || true
    cmp -s "$work/public" "$published" || fail "this Mac does not have the key of $published, and with another one
no installed copy would take an update. Bring the saved key first: $generate --account airflow -f FILE"
fi
"$generate" --account airflow >/dev/null || fail "$refused"
"$generate" --account airflow -p > "$work/public" || fail "$refused"
"$generate" --account airflow -x "$work/private" >/dev/null || fail "$refused"
store SPARKLE_PRIVATE_KEY < "$work/private"
cp "$work/public" "$published"
chmod 644 "$published"

echo
echo "Ready. Commit $published: it is public, and the app checks every update with it."
