import { CognitoIdentityProviderClient, ForgotPasswordCommand } from '@aws-sdk/client-cognito-identity-provider';
import crypto from 'crypto';

const client = new CognitoIdentityProviderClient({ region: 'us-east-1' });

const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.COGNITO_CLIENT_SECRET;

function calculateSecretHash(username, clientId, clientSecret) {
    const message = username + clientId;
    const hmac = crypto.createHmac('SHA256', clientSecret);
    hmac.update(message);
    return hmac.digest('base64');
}

export const forgetPassword = async (event) => {
    try {
        const { email } = JSON.parse(event.body);

        if (!email) {
            return {
                statusCode: 400,
                body: JSON.stringify({
                    error: 'Email is required.'
                })
            };
        }

        const secretHash = calculateSecretHash(email, CLIENT_ID, CLIENT_SECRET);

        const params = {
            ClientId: CLIENT_ID,
            Username: email,
            SecretHash: secretHash,
        };

        const command = new ForgotPasswordCommand(params);
        await client.send(command);

        return {
            statusCode: 200,
            body: JSON.stringify({
                message: 'Password reset code sent to your email.'
            })
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({
                error: 'Failed to initiate password reset.',
                details: error.message
            })
        };
    }
};
