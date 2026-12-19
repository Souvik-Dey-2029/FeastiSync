import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime';
import {
  TranscribeClient,
  StartTranscriptionJobCommand,
  GetTranscriptionJobCommand,
  MediaFormat,
} from '@aws-sdk/client-transcribe';
import {
  ExtractedEventCandidate,
  Event,
  GiftRecommendation,
  Message,
} from '@festisync/shared';
import crypto from 'node:crypto';
import { AppConfig } from '../config';

export class AiAdapter {
  private bedrock: BedrockRuntimeClient | null = null;
  private transcribe: TranscribeClient | null = null;

  constructor(private config: AppConfig) {
    if (config.mode === 'aws') {
      this.bedrock = new BedrockRuntimeClient({ region: config.awsRegion });
      this.transcribe = new TranscribeClient({ region: config.awsRegion });
    }
  }

  async transcribeVoiceFromS3(
    s3Key: string,
    mimeType: string
  ): Promise<{ transcript: string; source: 'aws-transcribe' | 'local-fallback'; error?: string }> {
    const extMap: Record<string, MediaFormat> = {
      'audio/mpeg': 'mp3',
      'audio/mp3': 'mp3',
      'audio/mp4': 'mp4',
      'audio/wav': 'wav',
      'audio/x-wav': 'wav',
      'audio/flac': 'flac',
      'audio/ogg': 'ogg',
      'audio/webm': 'webm',
    };
    const mediaFormat = extMap[mimeType.toLowerCase()];
    if (!mediaFormat) {
      return {
        transcript: '',
        source: 'local-fallback',
        error: `Unsupported audio format: ${mimeType}`,
      };
    }

    if (this.transcribe && this.config.s3Bucket) {
      const jobName = `festisync-voice-${crypto.randomUUID()}`;
      try {
        await this.transcribe.send(
          new StartTranscriptionJobCommand({
            TranscriptionJobName: jobName,
            LanguageCode: 'en-US',
            MediaFormat: mediaFormat,
            Media: { MediaFileUri: `s3://${this.config.s3Bucket}/${s3Key}` },
          })
        );

        for (let attempt = 0; attempt < 15; attempt++) {
          await new Promise((r) => setTimeout(r, 1500));
          const statusRes = await this.transcribe.send(
            new GetTranscriptionJobCommand({ TranscriptionJobName: jobName })
          );
          const job = statusRes.TranscriptionJob;
          if (job?.TranscriptionJobStatus === 'COMPLETED' && job.Transcript?.TranscriptFileUri) {
            const resp = await fetch(job.Transcript.TranscriptFileUri);
            const json = (await resp.json()) as {
              results?: { transcripts?: { transcript?: string }[] };
            };
            const transcript = json.results?.transcripts?.[0]?.transcript || '';
            return { transcript, source: 'aws-transcribe' };
          }
          if (job?.TranscriptionJobStatus === 'FAILED') {
            return {
              transcript: '',
              source: 'aws-transcribe',
              error: job.FailureReason || 'Transcription job failed',
            };
          }
        }
        return { transcript: '', source: 'aws-transcribe', error: 'Transcription timed out' };
      } catch (err) {
        return {
          transcript: '',
          source: 'aws-transcribe',
          error: err instanceof Error ? err.message : 'Transcribe error',
        };
      }
    }

    return {
      transcript: `Voice Invitation (${s3Key})\nVenue: Please confirm venue address`,
      source: 'local-fallback',
    };
  }

  async extractEventsFromText(
    rawText: string,
    userTimezone = 'UTC'
  ): Promise<{
    candidates: ExtractedEventCandidate[];
    warnings: string[];
    source: 'bedrock' | 'local-parser';
  }> {
    if (this.bedrock) {
      try {
        const prompt = `Extract festival, wedding, or celebration ceremonies from this invitation text.
Return ONLY valid JSON: { "candidates": [{ "title": string, "description": string, "category": string, "startAt": "ISO8601 UTC", "endAt": "ISO8601 UTC", "venueAddress": string, "uncertainFields": string[], "missingFields": string[], "evidence": string, "confidence": number }], "warnings": string[] }.
User timezone: ${userTimezone}.
Invitation text:
${rawText}`;

        const res = await this.bedrock.send(
          new ConverseCommand({
            modelId: this.config.bedrockModelId,
            messages: [{ role: 'user', content: [{ text: prompt }] }],
            inferenceConfig: { maxTokens: 1500, temperature: 0.1 },
          })
        );
        const text = res.output?.message?.content?.[0]?.text || '';
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]) as {
            candidates: Omit<ExtractedEventCandidate, 'candidateId'>[];
            warnings?: string[];
          };
          return {
            candidates: (parsed.candidates || []).map((c) => ({
              ...c,
              candidateId: crypto.randomUUID(),
            })),
            warnings: parsed.warnings || [],
            source: 'bedrock',
          };
        }
      } catch {
        // Fall through to local parser if Bedrock call fails
      }
    }

    // Deterministic local extraction parser
    return {
      ...this.parseInvitationLocally(rawText),
      source: 'local-parser',
    };
  }

  private parseInvitationLocally(rawText: string): {
    candidates: ExtractedEventCandidate[];
    warnings: string[];
  } {
    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const warnings: string[] = [];
    const candidates: ExtractedEventCandidate[] = [];

    // Detect multiple ceremonies separated by blank lines or ceremony keywords
    const ceremonyKeywords =
      /(haldi|mehendi|sangeet|wedding|ceremony|reception|dinner|party|puja|gala|brunch|celebration)/i;
    const dateRegex =
      /\b(\d{4}-\d{2}-\d{2}|\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{4})\b/i;
    const venueRegex = /(?:at|venue|location|address)[:\s]+(.+)/i;

    const blocks: string[][] = [];
    let current: string[] = [];
    for (const line of lines) {
      if (ceremonyKeywords.test(line) && current.length >= 2) {
        blocks.push(current);
        current = [line];
      } else {
        current.push(line);
      }
    }
    if (current.length > 0) blocks.push(current);

    for (const block of blocks) {
      const joined = block.join(' ');
      const title = block[0].slice(0, 120) || 'Celebration Event';
      const dateMatch = joined.match(dateRegex);
      const venueMatch = joined.match(venueRegex);

      const uncertainFields: string[] = [];
      const missingFields: string[] = [];

      let startAt: string | undefined;
      let endAt: string | undefined;

      if (dateMatch) {
        const parsedDate = new Date(dateMatch[1]);
        if (!Number.isNaN(parsedDate.getTime())) {
          parsedDate.setHours(18, 0, 0, 0);
          startAt = parsedDate.toISOString();
          const end = new Date(parsedDate.getTime() + 3 * 60 * 60 * 1000);
          endAt = end.toISOString();
          uncertainFields.push('startAt', 'endAt');
        }
      }

      if (!startAt) {
        missingFields.push('startAt', 'endAt');
      }

      const venueAddress = venueMatch ? venueMatch[1].trim() : undefined;
      if (!venueAddress) {
        missingFields.push('venueAddress');
      }

      candidates.push({
        candidateId: crypto.randomUUID(),
        title,
        description: joined.slice(0, 300),
        category: ceremonyKeywords.test(joined) ? 'Ceremony' : 'Social',
        startAt,
        endAt,
        venueAddress,
        uncertainFields,
        missingFields,
        evidence: joined.slice(0, 160),
        confidence: missingFields.length === 0 ? 0.82 : 0.55,
      });
    }

    if (candidates.some((c) => c.missingFields.length > 0)) {
      warnings.push('Some fields could not be extracted with certainty. Please review and confirm.');
    }

    return { candidates, warnings };
  }

  async generateGiftReply(
    event: Event,
    history: Message[],
    userMessage: string
  ): Promise<{
    reply: string;
    recommendations: GiftRecommendation[];
    source: 'bedrock' | 'local-assistant';
  }> {
    // Topic guardrail: keep assistant focused on event-specific gifts & preparation
    const offTopicPattern = /(write code|sql injection|politics|stock market|crypto|password)/i;
    if (offTopicPattern.test(userMessage)) {
      return {
        reply: `I'm your dedicated Gift Assistant for "${event.title}". I can only help with gift ideas, budgets, etiquette, and preparation for this event.`,
        recommendations: [],
        source: 'local-assistant',
      };
    }

    if (this.bedrock) {
      try {
        const systemPrompt = `You are FestiSync's Gift Assistant scoped strictly to the event "${event.title}" (${event.category || 'Celebration'}) on ${event.startAt} at ${event.venue.address}.
Never invent live store prices, stock availability, or delivery guarantees. Provide estimated price ranges only.`;

        const res = await this.bedrock.send(
          new ConverseCommand({
            modelId: this.config.bedrockModelId,
            system: [{ text: systemPrompt }],
            messages: [
              ...history.slice(-8).map((m) => ({
                role: (m.role === 'assistant' ? 'assistant' : 'user') as 'user' | 'assistant',
                content: [{ text: m.content }],
              })),
              { role: 'user', content: [{ text: userMessage }] },
            ],
            inferenceConfig: { maxTokens: 900, temperature: 0.4 },
          })
        );
        const text = res.output?.message?.content?.[0]?.text || '';
        if (text) {
          return {
            reply: text,
            recommendations: this.buildContextualRecommendations(event, userMessage),
            source: 'bedrock',
          };
        }
      } catch {
        // Fallback to local assistant
      }
    }

    const recommendations = this.buildContextualRecommendations(event, userMessage);
    const reply = `For "${event.title}" (${event.category || 'Celebration'}), here are tailored gift ideas based on your note. Estimated ranges are approximate—please verify availability with your chosen retailer before ordering.`;

    return {
      reply,
      recommendations,
      source: 'local-assistant',
    };
  }

  private buildContextualRecommendations(event: Event, userMessage: string): GiftRecommendation[] {
    const budgetMatch = userMessage.match(/\$?\s*(\d{2,4})/);
    const budget = budgetMatch ? Number(budgetMatch[1]) : 75;

    return [
      {
        name: 'Artisanal Brass & Crystal Keepsake Tray',
        estimatedPriceRange: `$${Math.max(25, Math.round(budget * 0.7))} – $${Math.round(budget * 1.1)}`,
        suitabilityReason: `Timeless home accent suited for ${event.title} hosts.`,
        category: 'Home & Keepsake',
      },
      {
        name: 'Curated Winter Gourmet & Tea Hamper',
        estimatedPriceRange: `$${Math.max(30, Math.round(budget * 0.6))} – $${budget}`,
        suitabilityReason: 'Consumable, universally appreciated, and easy to travel with.',
        category: 'Gourmet',
      },
      {
        name: 'Personalized Linen & Calligraphy Gift Set',
        estimatedPriceRange: `$${Math.max(20, Math.round(budget * 0.5))} – $${Math.round(budget * 0.9)}`,
        suitabilityReason: 'Thoughtful personal touch without exceeding your target budget.',
        category: 'Personalized',
      },
    ];
  }
}
