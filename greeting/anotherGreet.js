exports.anotherGreet = async(event) =>{
    try {
        const body = JSON.parse(event.body),
            name = body.name;
        if(!name){
            return {
                statusCode: 404,
                body: JSON.stringify({
                    message: "name field is required!"
                }),
            } 
        }
        else{
            return {
                statusCode:200,
                body: JSON.stringify({
                    message: `Hi ${name}!, now you can test the logs.`
                })
            }
        }
    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({
                    message: `Internal Server Error , ${error}`
                }),
        };
    }
}