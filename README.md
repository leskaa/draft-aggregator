# Dota 2 Draft Strategy Tool

Install dependencies with `npm ci` on Node.js 22.22.2+, 24.15.0+, or 26+ (within the supported release lines).

- `npm start` starts the development server at http://localhost:3000.
- `npm test` runs the app tests once.
- `npm run build` writes the static production site to `build/`. Serve that directory over HTTPS.

The browser calls the public [OpenDota API](https://docs.opendota.com/) directly. No backend or API credentials are needed; users' browsers must be able to reach OpenDota, and its anonymous rate limits apply.

- **Head-to-head:** OpenDota's `/heroes/{hero_id}/matchups` provides the selected opponent's record against each candidate. The draft score uses the candidate's win rate against the opponent, averaged across available pairs with at least 10 games each. This endpoint does not measure teammate synergy or use the ranked brackets below.
- **Pro Picks/Bans:** `/heroStats` provides picks and bans. The app normalizes the combined count against the most contested hero and compresses the result toward 50. This is a relative score, not a win rate.
- **Ranked Wins:** `/heroStats` provides wins and picks across Legend, Ancient, Divine, and Immortal. The app divides total wins by total picks across available brackets.

The draft score weights the available metrics and is not a predicted win probability. Picked heroes are excluded. With only ally picks, the score uses the enabled metagame metrics; ally synergy is not scored. Missing and undersampled data are omitted rather than treated as a 50% win rate.
