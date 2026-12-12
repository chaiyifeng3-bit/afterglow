# Afterglow • Did the volume last?

[Open the interactive study](https://chaiyifeng3-bit.github.io/afterglow/)
A fixed, reproducible study of Solana pool activity for the Long Tail Analytics, Data & Media track. Built with AI assistance in December 2026. No wallet or login required.

## Finding

On 12 December 2026 at 04:49 UTC, 18 of 42 sampled pools had a base-token return above SOL. Of those, 15 slowed (83%). Among the other 24, 23 slowed (96%). A slowdown was common across both groups. This single observation does not establish predictive power.

## Run

Open index.html locally or run `python3 -m http.server 8080` and visit http://localhost:8080. Choose a group, click a pair, inspect the calculation and download CSV. To collect a new snapshot in a separate copy, run `python3 refresh.py` with curl installed. The report updates on reload. Findings here describe the original sample. No keys required.

## How CoinGecko API is used

[CoinGecko API](https://www.coingecko.com/en/api/) supplies the 24h SOL/USD benchmark through /simple/price with include_24hr_change and include_last_updated_at. Each base token's percentage return minus this benchmark gives the percentage-point spread that defines the two price groups. We compare unrounded values.

## How Solana is used

[GeckoTerminal](https://www.geckoterminal.com/solana/pools) supplies onchain DEX pool records via /api/v2/networks/solana/pools, pages 1–5. Pool addresses link to the venue data. We deduplicate by address and require a 24h change, reserve field and positive volume before the last hour. Of 98 such pools, 42 had a reported creation time at least 24 hours before collection. Repeated pairs at different addresses count separately.

Pace = 23 × 1h USD volume / (24h USD volume − 1h USD volume). Values below one mean slowing. The sample favors active pools. Provider windows can differ slightly, including for SOL pairs. Low liquidity, wash trading and extreme price jumps can skew observations. Token labels do not verify identity. No predictions or trading advice.

![Study](docs/overview.png)
![Selected group](docs/slowed.png)
![Pool detail](docs/detail.png)
![Method](docs/method.png)
