# External Link Health Monitoring

The repository runs a separate, read-only link-health workflow every Monday at 03:00 UTC. It also runs when the checker, workflow or resource JSON data changes.

## What it checks

- Reads the eight resource datasets and deduplicates external HTTP(S) URLs.
- Sends HTTP HEAD requests, using a small ranged GET only when a provider rejects HEAD with 405 or 501.
- Uses a bounded timeout and limited concurrency.
- Classifies reachable, not-found, blocked/rate-limited, server-error, client-error, network-error and uncertain responses.
- Uploads a Markdown report as a GitHub Actions artifact for 30 days.

## What it does not do

- It does not edit resource JSON, remove listings, open issues, or mark a resource verified.
- It does not assess religious authenticity, scholarly quality, copyright, safety, free access or content accuracy.
- It cannot distinguish every provider-side bot block from a genuine access problem.

## Human review

Treat 404 and 410 as candidates for manual checking, not automatic deletion. Retry uncertain results later and open the destination in a normal browser. 401, 403, 429, timeouts and 5xx responses are not sufficient evidence that a resource should be removed. Record any approved correction separately and preserve the original provider context.

## First baseline run

The first scheduled-workflow test checked 98 unique URLs: 80 were reachable, 11 were blocked or rate-limited, 6 returned network errors, and 1 returned a server error. No 404 or 410 response was observed in that snapshot. The 18 non-reachable/uncertain results are candidates for manual review only; repeat checks and normal-browser inspection are required before changing any listing.

## Second snapshot (99 resources)

The next run checked 99 unique URLs: 82 reachable, 11 blocked or rate-limited, 5 network errors and 1 server error. No 404 or 410 response was observed. The 17 non-reachable/uncertain results remain candidates for human review only. [Open the workflow run and report artifact](https://github.com/SyedMuhammadAliNaqviSyed/shia-resource-hub/actions/runs/50673893270).

## Third snapshot (102 URLs, before the ShiaMultimedia hold)

The third successful run checked 102 unique URLs: 81 reachable, 13 blocked or rate-limited, 7 network errors and 1 server error. It included three ShiaMultimedia URLs that were subsequently withheld after their redirect chain led to an unrelated host. It also showed three Thaqalayn URLs redirecting from the old `.net` domain to the provider's current `.com` domain.

## Redirect-aware follow-up (99 active URLs)

After the ShiaMultimedia hold and the confirmed Thaqalayn domain update, the latest successful run checked 99 active URLs: 82 reachable, 11 blocked or rate-limited, 5 network errors and 1 server error. It reported zero cross-domain redirects and no 404/410 responses. [Open the latest run and artifact](https://github.com/SyedMuhammadAliNaqviSyed/shia-resource-hub/actions/runs/50674665839).

The three ShiaMultimedia entries remain withheld pending confirmation of a legitimate provider-controlled domain. The Thaqalayn URLs were updated because the current destination was independently confirmed on the provider's own About and homepage pages.
