import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const s3Client = new S3Client({ region: 'us-east-1' });

export const getUploadUrl = async (event) => {
    try {
        const bucketName = process.env.BUCKET_NAME;
        const { fileName, filetype } = JSON.parse(event.body);

        if (!fileName || !filetype) {
            return {
                statusCode: 500,
                body: JSON.stringify({
                    error: "fileName and fileType are required fields."
                })
            }
        }

            const command = new PutObjectCommand({
                Bucket: bucketName,
                Key: fileName,
                ContentType: filetype
            });

            const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });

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