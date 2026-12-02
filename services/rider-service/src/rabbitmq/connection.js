
const amqp = require("amqplib");

let channel;

const QUEUE = "rider_order_events";

const connectRabbitMQ = async () => {
    try {
        const connection = await amqp.connect(
            process.env.RABBITMQ_URL
        );

        channel = await connection.createChannel();

        await channel.assertQueue(QUEUE, {
            durable: true
        });

        console.log("Rider Service connected to RabbitMQ");
        console.log("Listening to queue:", QUEUE);

    } catch (error) {
        console.error("RabbitMQ connection failed:", error.message);
        throw error;
    }
};

const getChannel = () => channel;

module.exports = {
    connectRabbitMQ,
    getChannel,
    QUEUE
};
