# Intent: src/index.ts modifications

## What changed
Added Discord as a third channel option alongside WhatsApp and Telegram.

## Key sections

### Imports (top of file)
- Added: `DiscordChannel` from `./channels/discord.js`
- Added: `DISCORD_BOT_TOKEN`, `DISCORD_ONLY` from `./config.js`

### getAvailableGroups()
- Changed: filter now includes `c.jid.startsWith('dc:')` alongside `c.jid.endsWith('@g.us')` and `c.jid.startsWith('tg:')`

### main()
- Changed: WhatsApp conditional from `if (!TELEGRAM_ONLY)` to `if (!TELEGRAM_ONLY && !DISCORD_ONLY)`
- Added: conditional Discord creation (`if (DISCORD_BOT_TOKEN)`)

## Invariants
- All existing message processing logic (triggers, cursors, idle timers) is preserved
- The `runAgent` function is completely unchanged
- State management (loadState/saveState) is unchanged
- Recovery logic is unchanged
- Docker check is unchanged
- Telegram channel creation logic is unchanged
- The multi-channel architecture (channels array, findChannel) already supports any number of channels

## Must-keep
- The `escapeXml` and `formatMessages` re-exports
- The `_setRegisteredGroups` test helper
- The `isDirectRun` guard at bottom
- All error handling and cursor rollback logic in processGroupMessages
- All Telegram channel logic
- The outgoing queue flush and reconnection logic (in WhatsAppChannel, not here)
