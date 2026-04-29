import { DynamoDBClient, PutItemCommand } from '@aws-sdk/client-dynamodb';
import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';
import { sendOrderEmail } from '../services/sendEmail.js';
import axios from 'axios';
import crypto from 'crypto';



const dynamoDBClient = new DynamoDBClient({ region: 'us-east-1' });
const sqsClient = new SQSClient({ region: 'us-east-1' });

export const placeOrder = async (event) => {
    try {
        const { id, quantity, email } = JSON.parse(event.body);

        if (!id || !quantity || !email) {
            return {
                statusCode: 400,
                body: JSON.stringify({
                    error: "All the fields are requireds"
                }),
            };
        }

        const productResponse = await axios.get(process.env.PRODUCTS_API_URL);
        const approvedProducts = productResponse.data.products || [];
        const product = approvedProducts.find(p => p.id?.S === id);

        if (!product) {
            return {
                statusCode: 400,
                body: JSON.stringify({
                    error: "No Product have been found with this ID or not yet approved."
                }),
            };
        }

        const availableStock = parseInt(product.quantity?.N || "0");

        if (availableStock < quantity) {
            return {
                statusCode: 400,
                body: JSON.stringify({
                    message: "Insufficient stock Available",
                }),
            };
        }

        const orderId = crypto.randomUUID();
        const orderPayload = {
            id: orderId,
            productId: id,
            quantity: quantity.toString(),
            email: email,
            status: "PENDING",
            createdAt: new Date().toISOString(),
        };
        // send msg to SQS to store this data into dynamoDB earlier we were doing it manually.

        await sqsClient.send(
            new SendMessageCommand({
                QueueUrl: process.env.SQS_QUEUE_URL,
                MessageBody: JSON.stringify(orderPayload),
            })
        );

        await sendOrderEmail(
            email,
            orderId,
            product.productName?.S || "Unknown Product",
        )

        // await dynamoDBClient.send(
        //     new PutItemCommand({
        //         TableName: process.env.DYNAMO_TABLE,
        //         Item: orderPayload,
        //     })
        // );

        return {
            statusCode: 201,
            body: JSON.stringify({
                message: "Order Place Successfully",
                OrderId: `Order Id is : ${orderId}`,
            }),
        };

    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({
                error: error.message,
            }),
        };
    }
}