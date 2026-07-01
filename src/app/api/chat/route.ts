import { NextRequest } from 'next/server';
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: 'https://api.deepseek.com',
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, documentContext, imageData } = body as {
      messages: { role: 'user' | 'assistant'; content: string }[];
      documentContext: string;
      imageData?: { base64: string; name: string }[];
    };

    if (!process.env.DEEPSEEK_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'DEEPSEEK_API_KEY is not configured in .env.local' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Build system prompt with document context
    const systemPrompt = documentContext
      ? `You are an intelligent document assistant similar to NotebookLM. The user has uploaded documents and you must answer their questions based on the document content below.

IMPORTANT RULES:
- Answer questions ONLY based on the provided document content when the user asks about their documents.
- If the answer is not found in the documents, clearly state that.
- Provide specific quotes or references from the documents when possible.
- Be concise but thorough.
- Use markdown formatting for structured responses (headers, bullet points, code blocks, etc.).
- If the user asks a general question unrelated to documents, you may answer from your general knowledge but note it's not from their documents.

--- UPLOADED DOCUMENT CONTENT ---
${documentContext}
--- END DOCUMENT CONTENT ---`
      : `You are a helpful AI assistant. The user has not uploaded any documents yet. You can answer general questions, and suggest that they upload documents (PDF, DOCX, images, or text files) to ask questions about specific content. Use markdown formatting in your responses.`;

    // Build the messages array for the API
    type ChatMessage = {
      role: 'system' | 'user' | 'assistant';
      content: string | Array<{ type: string; text?: string; image_url?: { url: string } }>;
    };

    const apiMessages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
    ];

    // Add conversation history
    for (const msg of messages) {
      apiMessages.push({
        role: msg.role,
        content: msg.content,
      });
    }

    // If there are images and this is the latest user message, add image data
    if (imageData && imageData.length > 0) {
      const lastMsg = apiMessages[apiMessages.length - 1];
      if (lastMsg.role === 'user' && typeof lastMsg.content === 'string') {
        const contentParts: Array<{ type: string; text?: string; image_url?: { url: string } }> = [
          { type: 'text', text: lastMsg.content },
        ];
        for (const img of imageData) {
          contentParts.push({
            type: 'image_url',
            image_url: { url: img.base64 },
          });
        }
        lastMsg.content = contentParts;
      }
    }

    // Call DeepSeek API with streaming
    const stream = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: apiMessages as OpenAI.ChatCompletionMessageParam[],
      stream: true,
      temperature: 0.7,
      max_tokens: 4096,
    });

    // Create a ReadableStream for SSE
    const encoder = new TextEncoder();
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content || '';
            if (content) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content })}\n\n`)
              );
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error) {
          console.error('Stream error:', error);
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: 'Stream interrupted' })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error: unknown) {
    console.error('Chat API error:', error);
    const message =
      error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
