import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

const sesClient = new SESClient({ region: 'us-east-1' });

export const sendOrderEmail = async (toEmail, orderId, productName) => {
    try {
        const emailParams = {
            Source: process.env.SOURCE_EMAIL,
            Destination: {
                ToAddresses: [toEmail],
            },
            Message: {
                Subject: {
                    Data: 'Your Order Confirmation',
                    Charset: 'UTF-8',
                },
                Body: {
                    Text: {
                        Data: `Thankyou for placing an order with order id: ${orderId} \n Product is ${productName}`,
                        Charset: 'UTF-8',
                    },
                },
            },
        };

        const command = new SendEmailCommand(emailParams);
        const response = await sesClient.send(command);

        console.log('Email sent successfully:', response.MessageId);
        return response;

    } catch (error) {
        console.error('Error sending email:', error);
        throw error;
    }
};
