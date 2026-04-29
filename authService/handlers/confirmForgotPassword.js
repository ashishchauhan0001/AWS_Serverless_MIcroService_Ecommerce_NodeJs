import { CognitoIdentityProviderClient, ConfirmForgotPasswordCommand } from '@aws-sdk/client-cognito-identity-provider';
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

export const confirmForgotPassword = async (event) => {
    try {
        const { email, code, newPassword } = JSON.parse(event.body);

        if (!email || !code || !newPassword) {
            return {
                statusCode: 400,
                body: JSON.stringify({
                    error: 'Email, verification code, and new password are required.'
                })
            };
        }

        const secretHash = calculateSecretHash(email, CLIENT_ID, CLIENT_SECRET);

        const params = {
            ClientId: CLIENT_ID,
            Username: email,
            ConfirmationCode: code,
            Password: newPassword,
            SecretHash: secretHash,
        };

        const command = new ConfirmForgotPasswordCommand(params);
        await client.send(command);

        return {
            statusCode: 200,
            body: JSON.stringify({
                message: 'Password reset successfully. You can now sign in with your new password.'
            })
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({
                error: 'Failed to reset password.',
                details: error.message
            })
        };
    }
};
