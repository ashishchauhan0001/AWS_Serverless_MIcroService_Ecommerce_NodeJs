import { CognitoIdentityProviderClient, SignUpCommand } from "@aws-sdk/client-cognito-identity-provider";
import crypto from "crypto";
import { UserModel } from "../models/userModel.js";

const client = new CognitoIdentityProviderClient({ region: 'us-east-1' });

const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.COGNITO_CLIENT_SECRET;

// Function to calculate SECRET_HASH
function calculateSecretHash(username, clientId, clientSecret) {
    const message = username + clientId;
    const hmac = crypto.createHmac('SHA256', clientSecret);
    hmac.update(message);
    return hmac.digest('base64');
}

export const signUp = async (event) => {
    const { email, fullName, password } = JSON.parse(event.body);

    const secretHash = calculateSecretHash(email, CLIENT_ID, CLIENT_SECRET);

    const params = {
        ClientId: CLIENT_ID,
        Username: email,
        Password: password,
        SecretHash: secretHash,
        UserAttributes: [
            { Name: 'email', Value: email },
            { Name: 'name', Value: fullName },
        ]
    };

    try {
        const command = new SignUpCommand(params);
        await client.send(command);

        const newUser = new UserModel(email,fullName); 
        await newUser.save(); // we have a function named save in this file to save the use into DynamoDB

        return {
            statusCode: 200,
            body: JSON.stringify({ message: "User account created Successfully. Please enter the verification code which has been sent to your entered email" }),
        };
    } catch (error) {
        console.log('Error:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({ message: "unexpected Error : ", error: error.message }),
        };
    }
};