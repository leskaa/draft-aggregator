# draft-aggregator

The Dota 2 Draft Strategy Tool recommends heroes using opponent matchups and metagame data.

- `npm ci` installs dependencies.
- `npm run dev` starts the Vite development server.
- `npm run build` creates the static site in `dist/`. Serve that directory over HTTPS for production, or use `npm run preview` to preview it locally.

The browser calls the public [OpenDota API](https://docs.opendota.com/) directly. No backend, Netlify CLI, or API credentials are needed; users' browsers must be able to reach OpenDota, and its anonymous rate limits apply.

- **Head-to-head:** OpenDota's `/heroes/{hero_id}/matchups` provides the selected opponent's record against each candidate. The draft score uses the candidate's win rate against the opponent, averaged across available pairs with at least 10 games each. This endpoint does not measure teammate synergy or use the ranked brackets below.
- **Pro Picks/Bans:** `/heroStats` provides picks and bans. The app normalizes the combined count against the most contested hero and compresses the result toward 50. This is a relative score, not a win rate.
- **Ranked Wins:** `/heroStats` provides wins and picks across Legend, Ancient, Divine, and Immortal. The app divides total wins by total picks across available brackets.

The draft score weights the available metrics and is not a predicted win probability. Picked heroes are excluded. With only ally picks, the score uses the enabled metagame metrics; ally synergy is not scored. Missing and undersampled data are omitted rather than treated as a 50% win rate.
