import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import {DynamoDBClient, PutItemCommand} from '@aws-sdk/client-dynamodb';

const s3Client = new S3Client({ region: 'us-east-1' });
const dynamoDBClient = new DynamoDBClient({region: 'us-east-1'});
// this function is used to enter the fileName, type and category into dynamoDB tables 
export const getUploadUrl = async (event) => {
    try {
        const bucketName = process.env.BUCKET_NAME;
        const { fileName, filetype, categoryName } = JSON.parse(event.body);

        if (!fileName || !filetype || !categoryName) {
            return {
                statusCode: 400,
                body: JSON.stringify({
                    error: "fileName,fileType and categoryName are required fields."
                })
            }
        }

            const command = new PutObjectCommand({
                Bucket: bucketName,
                Key: fileName,
                ContentType: filetype
            });

            const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });

            const putItemCommand = new PutItemCommand({
                TableName: process.env.DYNAMO_TABLE,
                Item: {
                    fileName: {S:fileName},
                    categoryName: {S:categoryName},
                    createdAt: {S: new Date().toISOString()},
                }
            });

            await dynamoDBClient.send(putItemCommand);

            return {
                statusCode: 200,
                body: JSON.stringify({ uploadUrl: signedUrl }),
            };

    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({
                error: error.message
            })
        }
    }
}