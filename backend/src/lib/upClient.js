const baseURL = "https://api.up.com.au/api/v1";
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

    if (pathOrURL.startsWith("https")) {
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
export async function upFetch(pathOrURL, options = {}, attempt = 1) {
    const { method = "GET", body, query } = options;
    const url = buildUrl(pathOrURL,query);

    //Header that contain the bearer token is compulsary when making request to Up server
    const headers = { Authorization: `Bearer ${getToken()}` };
    if (body) {
        headers["Content-Type"] = "application/json";
    }

    //Making the request and wait for the response
    const response = await fetch(url, {
        method: method,
        headers: headers,
        body: body ? JSON.stringify(body) : undefined
    });

    //Temporary error: wait and try again with double wait time each time
    if (shouldRetry(response.status, attempt)) {
        const waitTime = 1000 * Math.pow(2, attempt - 1)
        console.warn(`Up API returned ${response.status}, retrying in ${waitTime}ms`)
        await sleep(waitTime);
        return upFetch(pathOrURL, options, attempt + 1);
    }

    //Any other error: Strop and report what Up said
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Up API ${response.status} on ${url.pathname}: ${errorText}`)
    }

    //204 = Succesfull response with no content
    if (response.status == 204) {
        return null;
    }

    return response.json();
}

/**
 * 
 * @param {*} path The url or path that need to be fetch from
 * @param {*} query Object of URL parameters
 * @returns 
 */

//This function is design to fetch all of the data recieve from Up bank
//The data can contain the 'link' data field which include the more data
export async function fetchAll(path, query) {
    let page = await upFetch(path, { query });
    const allItems = [...page.data]

    //While the page return by the api contain link and link.next
    while (page.links && page.links.next) {
        //Fetch the 'next' link
        page = await upFetch(page.links.next);
        allItems.push(...page.data);
    }

    return allItems;
}


//----------Helper----------------

//Check if the bearer token work and return Up's ping response
export function ping() {
    return upFetch("/util/ping")
}

//Fetch all the Up account (spending, save....)
export function getAccounts() {
    return fetchAll("/accounts", { "page[size]": PAGE_SIZE });
}

//Return all the categories
export async function getCategories() {
    const response = await upFetch('/categories');
    return response.data;
}

//Fetch all transactions, also can choose a range between 2 dates
export function getTransactions({ since, until } = {}) {
    return fetchAll("/transactions", {
        "page[size]": PAGE_SIZE,
        "filter[since]": since,
        "filter[until]": until
    });
}

//Retrieve 1 transaction by id
export async function getOneTransaction(id) {
    const response = await upFetch(`/transactions/${id}`);
    return response.data;
}

//Set a category for a transaction
export function setCategory(transactionId, categoryId) {
    let data = null;
    if (categoryId) {
        data = { type: "categories", id: categoryId }
    }

    return upFetch(`/transactions/${transactionId}/relationships/category`,
        {
            method: "PATCH",
            body: { data: data }
        });
}

//Add tag to a transaction
export function addTags(transactionId, tags) {
    const data = tags.map((tagId) => ({ type: "tags", id: tagId }));
    return upFetch(`/transactions/${transactionId}/relationships/tags`,
        {
            method: "POST",
            body: { data: data }
        }
    )
}





