import { setTimeout as sleep } from 'node:timers/promises';

// Represents an event claimed from PostgreSQL.
export interface OutboxEvent {
  id: string;
  topic: string;
  eventType: string;
  aggregateId: string;
  payload: unknown;
  attempts: number;
  createdAt: string;
  lockedBy: string;
}

// Database operations supplied by each microservice.
export interface OutboxRepository {
  claimNext(): Promise<OutboxEvent | null>;

  markPublished(event: OutboxEvent): Promise<void>;

  markPending(event: OutboxEvent, error: string, retryDelayMs: number): Promise<void>;
}

export interface OutboxPublisherOptions {
  repository: OutboxRepository;

  publish: (topic: string, key: string, event: unknown) => Promise<unknown>;

  pollIntervalMs?: number;

  onError?: (error: unknown) => void;
}

export function createOutboxPublisher(options: OutboxPublisherOptions) {
  const { repository, publish, pollIntervalMs = 2000, onError = console.error } = options;

  // Increase the retry delay after every failure.
  function getRetryDelay(attempts: number): number {
    return Math.min(2000 * 2 ** Math.min(20, Math.max(0, attempts - 1)), 300000);
  }

  // Process one pending event.
  async function processNext(): Promise<boolean> {
    // Atomically claim an available database event.
    const event = await repository.claimNext();

    // No events are currently available.
    if (!event) {
      return false;
    }

    try {
      // Publish the event using its original ID
      // and original creation timestamp.
      await publish(event.topic, event.aggregateId, {
        eventId: event.id,
        eventType: event.eventType,
        aggregateId: event.aggregateId,
        occurredAt: event.createdAt,
        payload: event.payload,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);

      // Kafka publishing failed.
      // Make the event available for a future retry.
      await repository.markPending(event, message.slice(0, 2000), getRetryDelay(event.attempts));

      onError(error);

      return true;
    }

    // Kafka acknowledged the event successfully.
    // Mark it as published in PostgreSQL.
    await repository.markPublished(event);

    return true;
  }

  // Continuously process available outbox events.
  async function start(signal: AbortSignal): Promise<void> {
    while (!signal.aborted) {
      try {
        const processed = await processNext();

        // Continue immediately if an event was found.
        if (processed) {
          continue;
        }
      } catch (error: unknown) {
        onError(error);
      }

      // Wait when there are no events or an error occurs.
      try {
        await sleep(pollIntervalMs, undefined, { signal });
      } catch (error: unknown) {
        if (!signal.aborted) {
          throw error;
        }
      }
    }
  }

  return {
    processNext,
    start,
  };
}
