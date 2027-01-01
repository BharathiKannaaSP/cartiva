import type { Kafka } from 'kafkajs';

export async function createProducer(kafka: Kafka) {
  const producer = kafka.producer({
    allowAutoTopicCreation: false,
  });

  // Establish the connection once.
  await producer.connect();

  return {
    // Publish a JSON event to Kafka.
    async publish<T>(topic: string, key: string, event: T) {
      const value = JSON.stringify(event);

      if (value === undefined) {
        throw new Error('Invalid Kafka event');
      }

      return producer.send({
        topic,
        acks: -1,
        messages: [
          {
            key,
            value,
          },
        ],
      });
    },

    // Close the connection during shutdown.
    async disconnect() {
      await producer.disconnect();
    },
  };
}
