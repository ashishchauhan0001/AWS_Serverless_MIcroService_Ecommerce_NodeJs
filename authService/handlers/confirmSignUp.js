import {CognitoIdentityProviderClient, ConfirmSignUpCommand} from '@aws-sdk/client-cognito-identity-provider'
import crypto from "crypto";

const client = new CognitoIdentityProviderClient({region:'us-east-1'});

const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.COGNITO_CLIENT_SECRET;

function calculateSecretHash(username, clientId, clientSecret) {
    const message = username + clientId;
    const hmac = crypto.createHmac('SHA256', clientSecret);
    hmac.update(message);
    return hmac.digest('base64');
}

export const confirmSignUp = async(event) => {
    const {email, confirmationCode} = JSON.parse(event.body);

    const secretHash = calculateSecretHash(email, CLIENT_ID, CLIENT_SECRET);

    const params = {
        ClientId: CLIENT_ID,
        Username: email,
        ConfirmationCode: confirmationCode,
        SecretHash: secretHash,
    };

    try {
        const command = new ConfirmSignUpCommand(params);
        await client.send(command);

        return {
            statusCode: 200,
            body: JSON.stringify({message: 'User Successfully confirmed!!'})
        }
    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({error: 'Failed to confirm sign up.', details: error.message})
        }
    }
}