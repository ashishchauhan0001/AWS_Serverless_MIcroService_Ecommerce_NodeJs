import { DynamoDBClient, UpdateItemCommand, ScanCommand } from '@aws-sdk/client-dynamodb';

const dynamoDbClient = new DynamoDBClient({ region: 'us-east-1' });

export const updateProductImage = async (event) => {
    try {

        const tableName = process.env.DYNAMO_TABLE;
        // extract the first event from the event
        const record = event.Records[0];

        const bucketName = record.s3.bucket.name;
        const fileName = record.s3.object.key;

        const imageUrl = `https://${bucketName}.s3.amazonaws.com/${fileName}`;

        const scanCommand = new ScanCommand({
            TableName: tableName,
            FilterExpression: "fileName = :fileName",
            ExpressionAttributeValues: {
                ":fileName": { S: fileName }
            },
        });

        const scanResult = await dynamoDbClient.send(scanCommand);

        if (!scanResult.Items || scanResult.Items.length === 0) {
            return {
                statusCode: 400,
                body: JSON.stringify({ message: "Product Not Found !"}),
            };
        }

        const productId = scanResult.Items[0].id.S;

        const updateItemCommand = new UpdateItemCommand({
            TableName: tableName,
            Key: { id: { S: productId } },
            UpdateExpression: "SET imageUrl = :imageUrl",
            ExpressionAttributeValues: {
                ":imageUrl": { S: imageUrl },
            },
        });

        await dynamoDbClient.send(updateItemCommand);

        return {
            statusCode: 200,
            body: JSON.stringify({ message: "Image URL updated successfully!!" }),
        }

    } catch (error) {

        return {
            statusCode: 500,
            body: JSON.stringify({ message: "Internal Server Errorrr !!", error: error.message }),
        };
    }
}