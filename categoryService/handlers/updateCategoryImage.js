import {DynamoDBClient, UpdateItemCommand} from '@aws-sdk/client-dynamodb';

const dynamoDbClient = new DynamoDBClient({region: 'us-east-1'});

export const updateCategoryImage = async(event) => {
    try {
        
        const tableName = process.env.DYNAMO_TABLE;
        const record = event.Records[0];
        console.log(" RECORD : ", record);

        const bucketName = record.s3.bucket.name;
        const fileName = record.s3.object.key;

        const imageUrl = `https://${bucketName}.s3.amazonaws.com/${fileName}`;

        const updateItemCommand = new UpdateItemCommand({
            TableName: tableName,
            Key: {fileName: {S:fileName}},
            UpdateExpression: "SET imageUrl = :imageUrl",
            ExpressionAttributeValues:{
                ":imageUrl": {S:imageUrl},
            },
        });

        await dynamoDbClient.send(updateItemCommand);

        return {
            statusCode: 200,
            body: JSON.stringify({message: "Image URL updated successfully!!"}),
        }

    } catch (error) {
        
        return {
            statusCode: 500,
            body: JSON.stringify({message: "Internal Server Errorrr !!", error: error.message}),
        };
    }
}