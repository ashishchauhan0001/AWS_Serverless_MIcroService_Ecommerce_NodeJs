import { CognitoIdentityProviderClient, GlobalSignOutCommand } from "@aws-sdk/client-cognito-identity-provider";
import crypto from "crypto";

const client = new CognitoIdentityProviderClient({ region: 'us-east-1' });

const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.COGNITO_CLIENT_SECRET;


export const signOut = async(event) => {
    const {accessToken} = JSON.parse(event.body);

    const params = {
        AccessToken: accessToken,
    };

    try {
        const command = new GlobalSignOutCommand(params);
        await client.send(command);

        return{
            statusCode: 200,
            body: JSON.stringify({message:"User logged out successfully!"}),
        }
    } catch (error) {
        return {
            statusCode: 400,
            body: JSON.stringify({error: "Unexpected Error ", details: error.message}),
        };
    }
};