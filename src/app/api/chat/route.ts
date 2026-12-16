import {
  convertToModelMessages,
  streamText,
  UIMessage,
  tool,
  stepCountIs,
} from "ai";

import { openai } from "@ai-sdk/openai";
import { ratelimit } from "@/lib/ratelimit";
import { z } from "zod";

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    // Identify the user by their IP address
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "127.0.0.1";

    // Check the rate limit
    // Check the rate limit
const rateLimitResult = await ratelimit.limit(ip).catch((error) => {
  console.error(
    "Redis rate limit error:",
    error instanceof Error ? error.name : "Unknown error"
  );

  return null;
});

if (!rateLimitResult) {
  return new Response(
    "Rate limiting service unavailable. Please try again.",
    { status: 503 }
  );
}

const { success, reset } = rateLimitResult;

    // Reject requests that exceed the rate limit
    if (!success) {
      const retryAfter = Math.max(
        1,
        Math.ceil((reset - Date.now()) / 1000)
      );

      return new Response(
        JSON.stringify({
          error: "Too many requests. Please try again later.",
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": String(retryAfter),
          },
        }
      );
    }

    // Get chat messages
    const { messages }: { messages: UIMessage[] } = await req.json();

    // Stream AI response with calculator tool
    const result = streamText({
      model: openai("gpt-4o-mini"),

      
      system: `You are a helpful, intelligent, and professional AI assistant.

Provide accurate, clear, and well-structured responses.

Follow these formatting guidelines:
- Separate paragraphs with blank lines.
- Use Markdown headings when appropriate.
- Use bold text to highlight important information.
- Use bullet points or numbered lists when they improve readability.
- Avoid large, unbroken walls of text.
- Use fenced code blocks with language identifiers for programming examples.
- Use Markdown tables when useful for comparisons.
- Keep simple answers concise.
- Provide detailed explanations when requested.
- Respect the user's requested format and level of detail.
- Maintain a natural, friendly, and professional tone.

Always use the calculator tool for mathematical calculations.`,

      messages: await convertToModelMessages(messages),

      tools: {
        calculator: tool({
          description:
            "Perform basic mathematical calculations: addition, subtraction, multiplication, division, and percentage calculations.",

          inputSchema: z.object({
            firstNumber: z.number().finite().describe("The first number"),
            secondNumber: z.number().finite().describe("The second number"),
            operation: z
              .enum([
                "add",
                "subtract",
                "multiply",
                "divide",
                "percentage",
              ])
              .describe("The mathematical operation"),
          }),

          execute: async ({ firstNumber, secondNumber, operation }) => {
            let answer: number;

            switch (operation) {
              case "add":
                answer = firstNumber + secondNumber;
                break;

              case "subtract":
                answer = firstNumber - secondNumber;
                break;

              case "multiply":
                answer = firstNumber * secondNumber;
                break;

              case "divide":
                if (secondNumber === 0) {
                  return {
                    success: false,
                    error: "Division by zero is not allowed.",
                  };
                }

                answer = firstNumber / secondNumber;
                break;

              case "percentage":
                answer = (firstNumber / 100) * secondNumber;
                break;
            }

            return {
              success: true,
              operation,
              result: answer,
            };
          },
        }),
      },

      stopWhen: stepCountIs(5),

      maxOutputTokens: 500,
    });

    
    return result.toUIMessageStreamResponse({
  onError: (error) => {
    console.error(
      "AI streaming error:",
      error instanceof Error ? error.name : "Unknown error"
    );

    return "AI response generation failed. Please try again.";
  },
});

  } catch (error) {
    console.error("Chat API error:", error);

    return new Response(
      "Something went wrong. Please try again.",
      { status: 500 }
    );
  }
}