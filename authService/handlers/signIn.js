import {CognitoIdentityProviderClient, InitiateAuthCommand} from '@aws-sdk/client-cognito-identity-provider'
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

export const signIn = async(event) => {
    try {
        console.log('Full event:', JSON.stringify(event));
        
        let bodyString = event.body;
        if (event.isBase64Encoded) {
            bodyString = Buffer.from(event.body, 'base64').toString('utf-8');
        }
        
        const {email, password} = JSON.parse(bodyString);
        
        console.log('Email:', email);

        const secretHash = calculateSecretHash(email, CLIENT_ID, CLIENT_SECRET);

        const params = {
            ClientId: CLIENT_ID,
            AuthFlow: 'USER_PASSWORD_AUTH',
            AuthParameters: {
                USERNAME: email,
                PASSWORD: password,
                SECRET_HASH: secretHash,
            },
        };

        const command = new InitiateAuthCommand(params);
        const response = await client.send(command);

        return {
            statusCode: 200,
            body: JSON.stringify({
                message: 'User Successfully Signed In!!',
                accessToken: response.AuthenticationResult.AccessToken,
                idToken: response.AuthenticationResult.IdToken,
                refreshToken: response.AuthenticationResult.RefreshToken,
            })
        }
    } catch (error) {
        console.log('Error:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({error: 'Failed to sign in.', details: error.message})
        }
    }
}