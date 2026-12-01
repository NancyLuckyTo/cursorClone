import { generateText } from "ai";
import { inngest } from "./client";
import { anthropic } from "@ai-sdk/anthropic";
import { deepseek } from "@ai-sdk/deepseek";

export const demoGenerate = inngest.createFunction(
  { id: "demo-generate" },
  { event: "demo/generate" },
  async ({ step }) => {
    await step.run("generate-text", async () => {
      return await generateText({
        // model: anthropic('claude-3-haiku-20240307'),
        // prompt: 'Write a vegetarian lasagna recipe for 4 people.',

        model: deepseek('deepseek-v4-flash'),
        prompt: 'Write a vegetarian lasagna recipe for 4 people.',  
      });
    })
  },
);
