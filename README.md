# Telegram Claude Bot

A Telegram bot that uses the Anthropic Claude API as its AI backend. Maintains per-user conversation history so Claude has context across messages.

## Setup

### 1. Get a Telegram Bot Token

1. Open Telegram and search for **@BotFather**
2. Send `/newbot` and follow the prompts (choose a name and username)
3. BotFather will give you a token like `123456789:ABCdefGHIjklMNOpqrSTUvwxYZ`
4. Copy that token — you'll need it in step 4

### 2. Get an Anthropic API Key

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Navigate to **API Keys** and create a new key
3. Copy the key — you'll need it in step 4

### 3. Install dependencies

Make sure you have [Node.js](https://nodejs.org) (v18+) installed, then:

```bash
npm install
```

### 4. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and fill in your tokens:

```
TELEGRAM_BOT_TOKEN=your_telegram_bot_token_here
ANTHROPIC_API_KEY=your_anthropic_api_key_here
```

Optionally set `CLAUDE_MODEL` to switch between models (see `.env.example`).

### 5. Run the bot

```bash
npm start
```

Open Telegram, find your bot, and start chatting.

## Commands

| Command  | Description                            |
|----------|----------------------------------------|
| `/start` | Reset conversation and show welcome    |
| `/clear` | Clear conversation history             |

## Models

| Model | Speed | Cost | Notes |
|-------|-------|------|-------|
| `claude-sonnet-4-6` | Medium | $$ | Default — best balance |
| `claude-haiku-4-5`  | Fast   | $  | Cheaper, good for simple tasks |

Change the model by setting `CLAUDE_MODEL` in your `.env` file.

## Notes

- Conversation history is stored **in memory** — it resets when the bot restarts
- Each user has their own isolated conversation history
- The bot only responds to text messages
