import { DynamoDBClient, PutItemCommand } from '@aws-sdk/client-dynamodb';

const dynamoDBClient = new DynamoDBClient({ region: 'us-east-1' });

export const processOrder = async (event) => {
    try {
        // SQS can send multiple records in a single event
        for (const record of event.Records) {
            const orderData = JSON.parse(record.body);

            const orderPayload = {
                id: { S: orderData.id },
                productId: { S: orderData.productId },
                quantity: { N: orderData.quantity },
                email: { S: orderData.email },
                status: { S: orderData.status },
                createdAt: { S: orderData.createdAt },
            };

            await dynamoDBClient.send(
                new PutItemCommand({
                    TableName: process.env.DYNAMO_TABLE,
                    Item: orderPayload,
                })
            );

            console.log(`Order ${orderData.id} processed successfully`);
        }

        return {
            statusCode: 200,
            body: JSON.stringify({
                message: "Orders processed successfully",
            }),
        };

    } catch (error) {
        console.error('Error processing order:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({
                error: error.message,
            }),
        };
    }
};
