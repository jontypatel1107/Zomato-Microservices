const {
  getChannel,
  QUEUE,
  RIDER_QUEUE
} = require("./connection");

const publishOrderEvent = (event) => {
  const channel = getChannel();

  if (!channel) {
    throw new Error("RabbitMQ channel is not ready");
  }

  const message = Buffer.from(
    JSON.stringify(event)
  );

  // Existing Restaurant Service queue
  channel.sendToQueue(
    QUEUE,
    message,
    { persistent: true }
  );

  // New Rider Service queue
  channel.sendToQueue(
    RIDER_QUEUE,
    message,
    { persistent: true }
  );

  console.log(
    "Order event published:",
    event.type
  );
};

module.exports = publishOrderEvent;