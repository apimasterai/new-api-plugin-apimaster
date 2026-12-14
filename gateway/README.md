# Optional gateway controls for v1.4.0

## Use the marketplace plugin on an unmodified gateway

Set **TaskPublicAddress** to your public New API origin, or verify its **ServerAddress** fallback. Keep the gateway's signing secret stable across replicas. Use HTTPS. Signed artifacts are bearer links. Keep query strings out of access logs. Clients should treat artifact links as opaque and should never pass a gateway key to a different host.

For asynchronous images use `POST /v1/images/generations/async`, then `GET /v1/images/tasks/{task_id}`. The latter returns signed gateway artifact links. A missing projection fails with HTTP 404. Retrieval depends on source availability unless New API has persisted the object. These URLs proxy remote files and do not guarantee permanent storage. Base64-only async responses have no downloadable source. Check the original task before resubmitting to avoid duplicate charges.

To disable the compatibility routes without changing New API, include [disable-legacy.nginx.conf](disable-legacy.nginx.conf) inside **each** public Nginx server block, run `nginx -t`, then reload. Keep the backend accessible only through this proxy. The rule returns 404 for both the root and plugin-key copies of the old prefix. Remove the include and reload to restore them. It does not remove routes from the internal gateway registry.

## Optional New API v1.0.0-rc.52 patch

The stock plugin cannot intercept every error rejected before a hook, write private host logs or change the synchronous OpenAI image bridge. For those controls use [new-api-rc52.patch](new-api-rc52.patch) on the [upstream rc.52 source](https://github.com/QuantumNous/new-api/tree/v1.0.0-rc.52). This is an optional source patch dated 2026-12-14, distributed under the upstream [AGPLv3](LICENSE). Keep the upstream notices and make the modified source available to your users. It is not installed by the plugin marketplace.

Apply from a clean rc.52 checkout with the downloaded patch outside that checkout.

    git apply --check ../new-api-rc52.patch
    git apply ../new-api-rc52.patch
    go test ./common -run TestPrivateTaskDiagnostics

Build and stage the gateway using the upstream frontend and Go build process. Enabling this build changes synchronous OpenAI Images for this plugin. URL responses store the private HTTPS source list in the task database and return gateway artifact links. Inline Base64 responses omit the URL. No inline image bytes are persisted by this change. Protect task data and backups, and configure retention. If a link cannot be made, the request can return 502 after the upstream has completed. Check task and billing records before retrying. Other plugins and the native Gemini relay keep their protocol behavior.

- Set `APIMASTER_DISABLE_LEGACY_ROUTES=1` on all gateway nodes and restart to omit both copies of the old routes from dispatch. The default keeps them. No Nginx rule is needed with this setting.
- Set `APIMASTER_ADMIN_ERROR_LOG` to an absolute path for a pre-created regular file with mode 0600 owned by the gateway process inside a private directory. Leave unset to disable private logging. No file is created automatically. The patched host appends selected submission and terminal polling errors as JSON lines with the public task ID, stage and time. It keeps up to 1024 bytes of diagnostic text after masking URLs and common credential patterns. It never writes the whole upstream body to this file. Messages can still contain provider names, balances or sensitive text. Restrict access to trusted administrators, rotate the file with the same permissions, and verify writes with a failed test task. Missing or insecure files skip logging. No raw message is copied into the public failure reason.
- Existing tasks and historical log entries are not rewritten. Reverting the host build restores the original synchronous behavior. Keep the plugin installed while tasks are pending.

## Retest

Run `node tests/hooks.mjs` and `new-api plugin lint plugin.js` from the plugin project. On Linux with network and mount namespace privileges, run `bash tests/run-gateway.sh /path/to/stock-new-api https://apimaster.ai 0` or `bash tests/run-gateway.sh /path/to/patched-new-api https://api.romaapi.com 1`. The last argument enables strict fixture assertions. Both origins work in either mode. The test uses an isolated SQLite database and synthetic TLS upstreams.

1. Submit an asynchronous image and check that all URL hosts match the gateway. Download a signed artifact and verify the link without its access parameter is rejected without authorization.
2. Fail an image task with a synthetic provider name and balance. Verify the status and image query show only a neutral reason. On the patched gateway verify private diagnostics and upstream HTTP error handling.
3. Configure a test expression, submit two resolutions, and compare the final task quotas. The fixture verifies a 1K output and a 2K request corrected to 4K.
4. With legacy routes disabled, check both legacy URL forms are unavailable while the standard routes still work.
