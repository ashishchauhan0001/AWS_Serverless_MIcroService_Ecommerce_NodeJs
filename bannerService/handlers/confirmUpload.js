import {DynamoDBClient, PutItemCommand} from '@aws-sdk/client-dynamodb'


const dynamoDBClient = new DynamoDBClient({region: 'us-east-1'});

export const confirmUpload = async(event) => {
    try {
        console.log('Event received:', JSON.stringify(event, null, 2));
        
        const tableName = process.env.DYNAMODB_TABLE;
        const bucketName = process.env.BUCKET_NAME;
        const record = event.Records[0];

        const fileName = record.s3.object.key;
        const imageUrl = `https://${bucketName}.s3.amazonaws.com/${fileName}`;
        const uploadedAt = new Date().toISOString();
        
        console.log('Saving to DynamoDB:', { fileName, imageUrl, uploadedAt });
        
        const putItemCommand = new PutItemCommand({
            TableName: tableName,
            Item:{
                fileName:{S: fileName},
                imageUrl:{S:imageUrl},
                uploadedAt: {S: uploadedAt},
            }
        });

        const result = await dynamoDBClient.send(putItemCommand);
        console.log('DynamoDB result:', result);

        return {
            statusCode: 200,
            body: JSON.stringify({message: "file uploaded & confirmed successfully"}),
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({
                error: error.message
            })
        }
    }
}