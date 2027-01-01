import type { Kafka } from 'kafkajs';

interface ConsumerContext {
  heartbeat: () => Promise<void>;
}

interface ConsumerOptions {
  groupId: string;
  topic: string;
  fromBeginning?: boolean;

  handler: (event: unknown, context: ConsumerContext) => Promise<void>;

  onCrash?: (error: Error) => void;
}

export async function createConsumer(kafka: Kafka, options: ConsumerOptions) {
  const consumer = kafka.consumer({
    groupId: options.groupId,
    allowAutoTopicCreation: false,
  });

  consumer.on(consumer.events.CRASH, ({ payload }) => {
    if (!payload.restart) {
      options.onCrash?.(payload.error);
    }
  });

  await consumer.connect();

  try {
    await consumer.subscribe({
      topic: options.topic,
      fromBeginning: options.fromBeginning ?? true,
    });

    await consumer.run({
      autoCommit: false,

      eachMessage: async ({ topic, partition, message, heartbeat }) => {
        if (message.value === null) {
          throw new Error('Empty Kafka message');
        }

        const event: unknown = JSON.parse(message.value.toString('utf8'));

        await options.handler(event, {
          heartbeat,
        });

        // Commit only after successful processing.
        await consumer.commitOffsets([
          {
            topic,
            partition,
            offset: (BigInt(message.offset) + 1n).toString(),
          },
        ]);
      },
    });

    return consumer;
  } catch (error) {
    await consumer.disconnect().catch(() => {
      /* empty */
    });

    throw error;
  }
}
