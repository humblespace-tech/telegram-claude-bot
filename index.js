require("dotenv").config();
const { Telegraf } = require("telegraf");
const Anthropic = require("@anthropic-ai/sdk");

const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const MODEL = process.env.CLAUDE_MODEL || "claude-sonnet-4-6";
const MAX_TOKENS = 1024;

// In-memory conversation history per user: { userId -> MessageParam[] }
const conversations = new Map();

function getHistory(userId) {
  if (!conversations.has(userId)) {
    conversations.set(userId, []);
  }
  return conversations.get(userId);
}

bot.start((ctx) => {
  conversations.delete(ctx.from.id);
  ctx.reply(
    "Hi! I'm a Claude-powered assistant. Send me any message and I'll respond.\n\n" +
      "Commands:\n" +
      "/start — reset conversation and show this message\n" +
      "/clear — clear conversation history"
  );
});

bot.command("clear", (ctx) => {
  conversations.delete(ctx.from.id);
  ctx.reply("Conversation history cleared.");
});

bot.on("text", async (ctx) => {
  const userId = ctx.from.id;
  const userMessage = ctx.message.text;
  const history = getHistory(userId);

  // Show typing indicator
  await ctx.sendChatAction("typing");

  history.push({ role: "user", content: userMessage });

  try {
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      messages: history,
    });

    const assistantText = response.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("");

    history.push({ role: "assistant", content: assistantText });

    await ctx.reply(assistantText);
  } catch (error) {
    // Remove the user message we added since the request failed
    history.pop();

    let friendlyMessage = "Sorry, something went wrong. Please try again.";

    if (error.status === 429) {
      friendlyMessage = "I'm being rate limited right now. Please wait a moment and try again.";
    } else if (error.status === 401 || error.status === 403) {
      friendlyMessage = "There's an issue with my API configuration. Please contact the bot admin.";
    } else if (error.status >= 500) {
      friendlyMessage = "The AI service is temporarily unavailable. Please try again later.";
    }

    console.error(`Error for user ${userId}:`, error.message || error);
    await ctx.reply(friendlyMessage);
  }
});

bot.launch();
console.log(`Bot started with model: ${MODEL}`);

// Graceful shutdown
process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
