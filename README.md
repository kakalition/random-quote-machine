# Random Quote Machine

freeCodeCamp **Front End Development Libraries** project.

React 17 app that shows a random quote, fetches a new one on demand, and links
to Twitter/X to share the current quote. Styled as an editorial "quotebook"
card with a warm paper palette.

## Run

```bash
npm install
npm run dev      # http://127.0.0.1:4173
npm run build    # production build in dist/
npm run preview  # serve the production build
```

## Tests

All 12 official freeCodeCamp tests pass. To verify locally, add the testable
projects bundle to `index.html` and open the page:

```html
<script src="https://cdn.freecodecamp.org/testable-projects-fcc/v1/bundle.js"></script>
```

## Implementation notes

- **React 17**, not 18: the challenge notes React 18 has known incompatibilities
  with fCC's test bundle.
- Quotes are pre-batched with Fisher-Yates sampling so each click yields a
  distinct quote immediately; when the batch is exhausted the machine fetches a
  fresh quote from `dummyjson.com` and falls back to the bundled list offline.
- All required ids: `#quote-box`, `#text`, `#author`, `#new-quote`, `#tweet-quote`.
- `#quote-box` is centered with flexbox on both axes (user story #11).
