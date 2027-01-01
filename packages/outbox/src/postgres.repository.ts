import { randomUUID } from 'node:crypto';

import type { Pool } from 'pg';

import type { OutboxEvent, OutboxRepository } from './publisher.js';

interface OutboxRow {
  id: string;
  topic: string;
  event_type: string;
  aggregate_id: string;
  payload: unknown;
  attempts: number;
  created_at: Date;
  locked_by: string;
}

export function createPostgresOutboxRepository(
  pool: Pool,
  leaseTimeoutMs = 300000,
): OutboxRepository {
  return {
    // Claim one available event.
    async claimNext(): Promise<OutboxEvent | null> {
      // Unique ownership token for this claim.
      const token = randomUUID();

      const result = await pool.query<OutboxRow>(
        `
          WITH next_event AS (
            SELECT id
            FROM public.outbox_events
            WHERE (
              status = 'PENDING'
              AND available_at <= NOW()
            )
            OR (
              status = 'PROCESSING'
              AND locked_at <= NOW()
                - ($1::bigint * INTERVAL '1 millisecond')
            )
            ORDER BY available_at, id
            LIMIT 1
            FOR UPDATE SKIP LOCKED
          )
          UPDATE public.outbox_events AS event
          SET
            status = 'PROCESSING',
            attempts = event.attempts + 1,
            locked_at = NOW(),
            locked_by = $2,
            updated_at = NOW()
          FROM next_event
          WHERE event.id = next_event.id
          RETURNING event.*
        `,
        [leaseTimeoutMs, token],
      );

      const row = result.rows[0];

      if (!row) {
        return null;
      }

      return {
        id: row.id,
        topic: row.topic,
        eventType: row.event_type,
        aggregateId: row.aggregate_id,
        payload: row.payload,
        attempts: row.attempts,
        createdAt: row.created_at.toISOString(),
        lockedBy: row.locked_by,
      };
    },

    // Mark the event as successfully published.
    async markPublished(event): Promise<void> {
      const result = await pool.query(
        `
          UPDATE public.outbox_events
          SET
            status = 'PUBLISHED',
            published_at = NOW(),
            locked_at = NULL,
            locked_by = NULL,
            last_error = NULL,
            updated_at = NOW()
          WHERE id = $1
            AND status = 'PROCESSING'
            AND locked_by = $2
        `,
        [event.id, event.lockedBy],
      );

      if (result.rowCount !== 1) {
        throw new Error(`Outbox event ownership lost: ${event.id}`);
      }
    },

    // Return the event to PENDING for a future retry.
    async markPending(event, error, retryDelayMs): Promise<void> {
      const result = await pool.query(
        `
          UPDATE public.outbox_events
          SET
            status = 'PENDING',
            available_at = NOW()
              + ($3::bigint * INTERVAL '1 millisecond'),
            locked_at = NULL,
            locked_by = NULL,
            last_error = $4,
            updated_at = NOW()
          WHERE id = $1
            AND status = 'PROCESSING'
            AND locked_by = $2
        `,
        [event.id, event.lockedBy, retryDelayMs, error],
      );

      if (result.rowCount !== 1) {
        throw new Error(`Outbox event ownership lost: ${event.id}`);
      }
    },
  };
}
