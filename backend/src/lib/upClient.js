const baseURL = "https://api.up.com/api/v1";
const MAX_RETRIES = 5;
const PAGE_SIZE = 100;

//Pause for the given number of milisecond
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

//Fetch the token from the env file
function getToken() {
    const token = process.env.UP_TOKEN;

    //If token not exist then throw an error
    if (!token) throw new Error("Up token is missing from .env file");
    return token
}


/**
 * 
 * @param {*} pathOrURL full URL of the path of a full URL
 * @param {*} query object of URL parameters
 * @returns {url} the full url
 */

//Build the full url for a request
function buildUrl(pathOrURL, query) {
    let url;

    if (pathOrURL.startWith("https")) {
        url = new URL(pathOrURL);   //already a full link
    } else {
        url = new URL(baseURL + pathOrURL)      //append to the base url if it's a short link
    }

    if (query) {
        for (const [key, value] of Object.entries(query)) {
            //Skip emtpy filters
            if (value !== null && value !== undefined) {
                url.searchParams.set(key, value);
            }
        }
    }

    return url
}

/**
 * 
 * @param {*} status The current status of the request
 * @param {*} attempt how many times have we try this request
 * @returns boolean value dictate if we should try this request again
 */
function shouldRetry(status, attempt) {
    // Error 429  mean we have been rate limited
    // Error 500 and above indicate server-side errror
    const isTemporaryError = status === 429 || status >= 500;
    return isTemporaryError && attempt <= MAX_RETRIES;
}


/**
 * 
 * @param {*} pathOrURL Path or URL 
 * @param {*} options options with the request including method, body, query
 * @param {*} attempt number of attempt
 * @returns response from Up
 */
export async function upFetch(pathOrURL, options = {}, attempt = 1){
    const {method = "GET", body, query} = options;
    const url = buildUrl(pathOrURL);

    //Header that contain the bearer token is compulsary when making request to Up server
    const headers = {Authorization: `Bearer ${getToken()}`};
    if(body){
        headers["Content_Type"] = "application/json";
    }

    //Making the request and wait for the response
    const response = await fetch(url, {
        method : method, 
        headers: headers, 
        body: body? JSON.stringify(body) : undefined
    });

    //Temporary error: wait and try again with double wait time each time
    if(shouldRetry(response.status, attempt)){
        const waitTime = 1000 * Math.pow(2, attempt - 1)
        console.warn(`Up API returned ${response.status}, retrying in ${waitTime}ms`)
        await sleep(waitTime);
        return upFetch(pathOrURL, options, attempt + 1);
    }

    //Any other error: Strop and report what Up said
    if(!response.ok){
        const errorText = await response.text();
        throw new Error(`Up API ${response.status} on ${url.pathname}: ${errorText}`)
    }

    //204 = Succesfull response with no content
    if(response.status = 204){
        return null;
    }

    return response.json();
}