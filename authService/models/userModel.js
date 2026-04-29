import {DynamoDBClient, PutItemCommand} from '@aws-sdk/client-dynamodb'
import crypto from "crypto";

const TABLE_NAME = "Users";

const dynamoClient = new DynamoDBClient({region: 'us-east-1'});

export class UserModel{
    constructor(email,fullName){
        this.userId = crypto.randomUUID();
        this.email = email;
        this.fullName = fullName;
        this.state = '';
        this.city = '';
        this.locality = '';
        this.createdAt = new Date().toISOString();
    }

    async save(){
        const params = {
            TableName : TABLE_NAME,
            Item:{
                userId: {S: this.userId},
                email: {S:this.email},
                fullName: {S:this.fullName},
                state: {S:this.state},
                city: {S:this.city},
                locality: {S:this.locality},
                createdAt: {S:this.createdAt}
            },
        }

        try {
            await dynamoClient.send(new PutItemCommand(params));
        } catch (error) {
            throw error;
        }
    }
}