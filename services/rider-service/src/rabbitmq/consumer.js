
const {
    getChannel,
    QUEUE
} = require("./connection");

const Delivery = require("../models/Delivery");

const startConsumer = () => {
    const channel = getChannel();

    if (!channel) {
        throw new Error("RabbitMQ channel is not ready");
    }

    channel.consume(QUEUE, async (message) => {
        if (!message) return;

        try {
            const event = JSON.parse(
                message.content.toString()
            );

            console.log("Rider Service received:", event.type);

            // ORDER CREATED
            if (event.type === "order.created") {

                const deliveryData = {
                    orderId: event.orderId,
                    userId: event.userId,
                    restaurantId: event.restaurantId,
                    items: event.items,
                    totalAmount: event.totalAmount,
                    deliveryAddress: event.deliveryAddress
                };

                // Prevent duplicate deliveries for the same order
                await Delivery.updateOne(
                    { orderId: event.orderId },
                    {
                        $setOnInsert: deliveryData
                    },
                    { upsert: true }
                );

                console.log(
                    "Delivery created for order:",
                    event.orderId
                );
            }

            // ORDER CANCELLED
            else if (event.type === "order.cancelled") {

                const result = await Delivery.updateOne(
                    {
                        orderId: event.orderId,
                        status: {
                            $in: ["AVAILABLE", "ASSIGNED"]
                        }
                    },
                    {
                        $set: {
                            status: "CANCELLED",
                            riderId: null
                        }
                    }
                );

                console.log(
                    "Delivery cancellation processed:",
                    event.orderId,
                    "Modified:",
                    result.modifiedCount
                );
            }

            channel.ack(message);

        } catch (error) {
            console.error("Rider event processing failed:", error);

            // Reject malformed or failed messages without requeueing.
            channel.nack(message, false, false);
        }
    });

    console.log("Rider Service consumer started");
};

module.exports = startConsumer;
