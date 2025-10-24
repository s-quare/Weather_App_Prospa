exports.handler = async function (event, context) {

    const API_KEY = process.env.WEATHER_API_KEY;
    const API_URL = 'https://api.weatherapi.com/v1/current.json';

    //check method
    if (event.httpMethod !== 'GET') {
        return {
            statusCode: 405,
            body: JSON.stringify({ success: false, message: 'Method Not Allow' })
        }
    }

    //validate
    const location = event.queryStringParameters.location;
    if (!location) {
        return {
            statusCode: 400,
            body: JSON.stringify({ success: false, message: 'Search a valid location' })
        }
    }

    try {
        const url = `${API_URL}?key=${API_KEY}&q=${encodeURIComponent(location)}`

        const response = await fetch(url);
        const data = await response.json()

        if (data.error) {
            return {
                statusCode: 404,
                body: JSON.stringify({ success: false, message: data.error.message || 'Location or API error' })
            }
        }
        //success 
        return {
            statusCode: 200,
            body: JSON.stringify({
                success: true,
                weatherData: data
            })
        }
    } catch (err) {
        return {
            statusCode: 500,
            body: JSON.stringify({
                success: false,
                message: 'Server Error'
            })
        }
    }
}