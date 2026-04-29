import {DynamoDBClient, ScanCommand, DeleteItemCommand} from '@aws-sdk/client-dynamodb';
import {SNSClient, PublishCommand} from '@aws-sdk/client-sns';

const dynamoDbClient = new DynamoDBClient({region:'us-east-1'});
const snsClient = new SNSClient({region: "us-east-1"});

export const cleanupCategories = async() => {
    try {
        
        const tableName = process.env.DYNAMO_TABLE;
        const snsTopicArn = process.env.SNS_TOPIC_ARN;
        const oneHourAgo = new Date(Date.now() - 60*60*1000).toISOString();

        const scanCommand = new ScanCommand({
            TableName: tableName,
            FilterExpression:"createdAt < :oneHourAgo AND attribute_not_exists(imageUrl)",
            ExpressionAttributeValues:{
                ":oneHourAgo": {S: oneHourAgo}
            }
        });

        const {Items} = await dynamoDbClient.send(scanCommand);

        if(!Items || Items.length === 0){
            return {
                statusCode: 200,
                body: JSON.stringify({
                    message: " No Categories are found for the cleanup"
                }),
            };
        }

        let deletedCount = 0;
        for(const item of Items){
            const deleteItemCommand = new DeleteItemCommand({
                TableName: tableName,
                Key: {fileName: {S:item.fileName.S}}
            });

            await dynamoDbClient.send(deleteItemCommand);
            deletedCount++;
        }

        // after deletion of items we need to send a notification alert via email(SNS) to the user
        const snsMessage = `Cleanup completed successfully. Delected ${deletedCount} outdated categories from the database.`;

        await snsClient.send(new PublishCommand({
            TopicArn: snsTopicArn,
            Message: snsMessage,
            Subject: "Category cleaup Notification",
        }))

        return {
            statusCode: 200,
            body: JSON.stringify({
                message: `${deletedCount} items deleted successfully. These Items does not have a image while posting`
            })
        }
    } catch (error) {
         return {
            statusCode: 500,
            body: JSON.stringify({
                error: error.message,
            })
        }
    }
}