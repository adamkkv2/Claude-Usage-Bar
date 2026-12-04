# Claude Usage Bar

A Tampermonkey userscript that shows your Claude usage limits right inside the chat box on claude.ai, so you don't have to open Settings → Usage.

- **5-hour** and **weekly** limits as small bars, each with a countdown and the exact reset time or date
- Colors follow Claude's own thresholds: Claude logo orange normally, amber from 75%, red from 90%
- Matches Claude's light and dark themes
- Fits narrow windows by dropping detail step by step; at its narrowest the 5-hour bar becomes a small ring
- Click the bar to refresh; it also refreshes every minute

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. Open [claude-usage-bar.user.js](https://raw.githubusercontent.com/adamkkv2/Claude-Usage-Bar/main/claude-usage-bar.user.js) and click **Install**.

Installed this way, Tampermonkey picks up new versions automatically.

## Credit

Based on the [Claude Usage](https://addons.mozilla.org/firefox/addon/claude-usage/) Firefox add-on by Matthew Yurkunas (MIT). This version fixes a page-wide re-render loop that could crash the tab, and adds the colors, reset times and narrow-window layout. See [LICENSE](LICENSE).

## Changelog

- **2.4** – Bar text centered between the box's top and the divider. More room under the divider so Claude's stop button no longer touches it. Tracks follow Claude's new see-through tint style. Switches instantly when you change Claude's theme.
- **2.3** – Works with Claude's redesigned chat box (the bar sits at the top inside it). Divider matches the box's edge. Auto-updates through Tampermonkey.
- **2.2** – First version in this repo.
