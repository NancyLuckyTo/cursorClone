// POST localhost:3000/api/demo/blocking
import { generateText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { deepseek } from "@ai-sdk/deepseek";

export async function POST() {
  const response = await generateText({
    // model: anthropic('claude-3-haiku-20240307'),
    // prompt: 'Write a vegetarian lasagna recipe for 4 people.',

    model: deepseek('deepseek-v4-flash'),
    prompt: 'Write a vegetarian lasagna recipe for 4 people.',  
  });

  return Response.json({ response });
};