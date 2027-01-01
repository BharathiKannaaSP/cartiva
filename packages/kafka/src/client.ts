import { Kafka } from 'kafkajs';

interface KafkaOptions {
  clientId: string;
  brokers: string[];
}

export function createKafkaClient(options: KafkaOptions) {
  return new Kafka({
    clientId: options.clientId,
    brokers: options.brokers,
  });
}
