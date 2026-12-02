
const amqp = require("amqplib");

const connectRabbitMQ = async () => {
  try {
    const connection = await amqp.connect(
      process.env.RABBITMQ_URL
    );

    const channel = await connection.createChannel();

    await channel.assertQueue("order_events", {
      durable: true,
    });

    console.log("Restaurant Service connected to RabbitMQ!");
    console.log("Waiting for order events...");

    channel.consume("order_events", (message) => {
      if (message !== null) {
        try {
          const event = JSON.parse(
            message.content.toString()
          );

          console.log("Received RabbitMQ event:");
          console.log(JSON.stringify(event, null, 2));

          if (event.event === "order.created") {
            console.log("New order received!");
          } else if (event.event === "order.cancelled") {
            console.log("An order was cancelled!");
          }

          channel.ack(message);
        } catch (error) {
          console.error("Error processing RabbitMQ message:", error.message);

          // Reject malformed messages without requeueing.
          channel.nack(message, false, false);
        }
      }
    });

    return connection;
  } catch (error) {
    console.error(
      "Restaurant Service RabbitMQ error:",
      error.message
    );

    throw error;
  }
};

module.exports = connectRabbitMQ;
