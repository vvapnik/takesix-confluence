# TakeSix for Confluence

A Confluence Cloud macro that shows a [TakeSix](https://takesix.vapnik.de/) diagram on a page: at most six blocks per screen, and any block opens into up to six more.

The diagram is stored in the page itself and never leaves Confluence. No TakeSix account or cloud is involved.

## Install

From the Atlassian Marketplace: a site admin searches for “TakeSix” under **Apps → Explore more apps**. The app is free and asks for no permissions. More on [takesix.vapnik.de/confluence](https://takesix.vapnik.de/confluence/), with the [privacy policy](https://takesix.vapnik.de/confluence/#privacy) and [terms](https://takesix.vapnik.de/confluence/#terms).

Or run your own copy under your Atlassian account, see [Development](#development).

## Use

1. Make a `.takesix.json` diagram: with an AI agent and the [TakeSix skill](https://takesix.vapnik.de/agents/), or in the [editor](https://takesix.vapnik.de/editor/).
2. In a Confluence page, type `/TakeSix` and choose **TakeSix diagram**.
3. Paste the JSON or load it from the file. The settings check the document before saving and show its size.
4. Publish the page.

The document is stored in the macro's configuration, inside the page. A 31 KB document saves fine; the upper limit is not measured yet. By default the macro grows to fit the diagram, with no scrolling inside; a fixed height is an option.

## Runs on Atlassian

The app qualifies for [Runs on Atlassian](https://developer.atlassian.com/platform/forge/runs-on-atlassian/) (`forge eligibility` and every `forge deploy` confirm it):

- no egress, no remotes, no backend functions, no storage of its own;
- no scopes: the app calls no Atlassian API, the document comes with the macro's config;
- the viewer menu is turned off, because its "Open in editor" link would carry the diagram to takesix.vapnik.de.

## Development

Requires Node.js 22+ and the [Forge CLI](https://developer.atlassian.com/platform/forge/getting-started/) (`npm i -g @forge/cli`).

```bash
npm install
npm test           # config, validation, attachment loading
npm run typecheck
npm run build      # static/macro and static/config, the two Custom UI resources
npm run dev        # dev/: the macro body without Forge, to check the height fitting
```

To run your own copy, with your Atlassian account and a [Confluence Cloud site](https://go.atlassian.com/cloud-dev):

```bash
forge login
forge register     # writes your own app id into manifest.yml
npm run deploy     # build + forge deploy to the development environment
forge install --product confluence --site <your-site>.atlassian.net
```

For a copy your whole site uses, deploy to production: `npm run build && forge deploy -e production`, then `forge install -e production`.

## Layout

- `manifest.yml`: the macro, its config editor, permissions.
- `src/lib/source.ts`: the config shape, validation with `@takesix/core`; attachment listing and download for a later version. Tested in `test/`.
- `src/ui/macro`: the macro on the page, the `TakeSix` viewer from `@takesix/react`; `Fit.tsx` grows the box to the diagram.
- `src/ui/config`: the settings dialog: the JSON (pasted or loaded from a file) and the height.
- `dev/`: a local page with the macro body and an example diagram, no Forge needed.

## Not yet

- A `.takesix.json` attachment on the page as the source. The code is in `src/lib/source.ts`; it needs the `read:attachment:confluence` scope, and on the test site Confluence did not upload a `.json` attachment.
- The size limit of the macro config.

## License

MIT

This project is developed with the help of [Claude Code](https://claude.com/claude-code) (Anthropic).
