import {DynamoDBClient, ScanCommand} from '@aws-sdk/client-dynamodb';

const dynamoDbClient = new DynamoDBClient({region: "us-east-1"});

export const getApprovedProducts = async () => {
    try {
        
        const tableName = process.env.DYNAMO_TABLE;

        const scanCommand = new ScanCommand({
            TableName: tableName,
            FilterExpression: "isApproved = :trueVal",
            ExpressionAttributeValues: {
                ":trueVal": {BOOL: true}
            }
        })

        const {Items} = await dynamoDbClient.send(scanCommand);

        return {
            statusCode: 200,
            body: JSON.stringify({
                message:"Approved Products fetched successfully.",
                products: Items || []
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