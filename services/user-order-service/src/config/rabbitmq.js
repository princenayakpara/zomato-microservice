
const amqp = require("amqplib");

let channel;

const connectRabbitMQ = async () => {
  try {
    const connection = await amqp.connect(process.env.RABBITMQ_URL);

    channel = await connection.createChannel();

    await channel.assertQueue("order_events", {
      durable: true,
    });

    console.log("RabbitMQ connected successfully!");
    console.log("Queue 'order_events' is ready!");

    return channel;
  } catch (error) {
    console.error("RabbitMQ connection error:", error.message);
    throw error;
  }
};

const getChannel = () => {
  if (!channel) {
    throw new Error("RabbitMQ channel is not initialized");
  }

  return channel;
};

module.exports = {
  connectRabbitMQ,
  getChannel,
};
