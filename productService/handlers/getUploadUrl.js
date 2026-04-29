import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { DynamoDBClient, PutItemCommand } from '@aws-sdk/client-dynamodb';
import crypto from "crypto";

const s3Client = new S3Client({ region: 'us-east-1' });
const dynamoDBClient = new DynamoDBClient({ region: 'us-east-1' });
// this function is used to enter the fileName, type and category into dynamoDB tables 
export const getUploadUrl = async (event) => {
    try {
        const bucketName = process.env.BUCKET_NAME;
        const { fileName, filetype, productName, productPrice, descrption, quantity, category, email } = JSON.parse(event.body);

        if (!fileName || !filetype || !productName || !productPrice || !descrption || !quantity || !email) {
            return {
                statusCode: 400,
                body: JSON.stringify({
                    error: "All fields are required fields."
                })
            }
        }

        const command = new PutObjectCommand({
            Bucket: bucketName,
            Key: fileName,
            ContentType: filetype
        });

        const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
        const productId = crypto.randomUUID();

        const putItemCommand = new PutItemCommand({
            TableName: process.env.DYNAMO_TABLE,
            Item: {
                id: {S: productId},
                fileName: { S: fileName },
                productName: { S: productName },
                productPrice: {N: productPrice.toString()},
                category: {S:category},
                descrption: {S: descrption},
                quantity: {N: quantity.toString()},
                email: {S: email},
                isApproved: {BOOL: false},
                createdAt: {S: new Date().toISOString()},
            }
        });

        await dynamoDBClient.send(putItemCommand);

        return {
            statusCode: 201,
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