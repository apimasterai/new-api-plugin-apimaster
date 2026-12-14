# Stock gateway verification for v2.1.0

Install the official plugin on New API rc.52. Keep TaskPublicAddress on your HTTPS origin and keep the signing secret stable across replicas. Use the original APIMaster or RomaAPI origin. A proxy in front of those services must preserve X-Task-Privacy and avoid injecting diagnostic error bodies. Neither this plugin nor an upstream handler can redact a response generated separately by an intermediary.

To disable compatibility routes, include [disable-legacy.nginx.conf](disable-legacy.nginx.conf) inside every public Nginx server block, validate with nginx -t and reload. Test both direct and key-prefixed legacy URLs for 404. Keep the underlying listener private.

## Retest

- Submit synchronous generation and multipart edits with url and b64_json. Decode the inline bytes. A URL-only reply fails closed.
- Fetch a successful async image from its signed local link. An unsigned request and a second user's task lookup must fail.
- Trigger a rejected submission and a failed poll. Compare client-visible text with the synthetic upstream message.
- Check pricing preview, a 1K image, a requested 2K image delivered at 4K and a video with separate input and output time.
- Run node tests/hooks.mjs and bash tests/run-gateway.sh /path/to/new-api https://apimaster.ai. Repeat with https://api.romaapi.com. The integration suite needs Linux network and mount namespaces, Python requests, OpenSSL and iproute2. It uses synthetic TLS services and a disposable SQLite database. Provider middleware has separate server-side tests.
- Run python3 tools/sync_prices.py --multiplier 1.2 before release. Verify plugin overrides, both Kling modes and measured PixVerse and Vidu usage on the stock gateway.
- Run python3 tests/pricing.py for offline inventory checks. Save the data object from the task feed to a file and run the following from the matching upstream New API source tree to exercise all published formulas using its billing engine.

```sh
go run -mod=readonly /path/to/plugin/tests/expressions.go /path/to/task-prices.json
```
- Pass the same JSON file as a third argument to tests/run-gateway.sh for a separate full catalog import test. It checks plugin prices, repeat imports and preservation of existing model prices in the disposable database.
