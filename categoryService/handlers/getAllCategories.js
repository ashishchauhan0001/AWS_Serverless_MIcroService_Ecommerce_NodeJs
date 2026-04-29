import {DynamoDBClient, ScanCommand} from '@aws-sdk/client-dynamodb';

const dynamoDBClient = new DynamoDBClient({region:'us-east-1'});

export const getAllCategories = async() => {
    try {
        
        const tableName = process.env.DYNAMO_TABLE;

        const scanCommand = new ScanCommand({
            TableName: tableName,
        });

        const {Items} = await dynamoDBClient.send(scanCommand);

        return {
            statusCode: 200,
            body: JSON.stringify({
                message: "Categories fetched successfully.",
                categories: Items || []
            }),
        };

    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({
                error: error.message
            }),
        };
    }
}