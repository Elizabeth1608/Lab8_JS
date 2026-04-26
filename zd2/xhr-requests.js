const CORS_PROXY = 'https://cors-anywhere.herokuapp.com/';

const apiList = [
    { name: 'CAT_FACT', url: 'https://catfact.ninja/fact' },
    { name: 'RANDOM_DOG', url: 'https://dog.ceo/api/breeds/image/random' },
    { name: 'CHUCK_NORRIS', url: 'https://api.chucknorris.io/jokes/random' },
    { name: 'RANDOM_USER', url: 'https://randomuser.me/api/' },
    { name: 'KANYE_QUOTE', url: 'https://api.kanye.rest' }
];

function request(url, callback) {
    const xhr = new XMLHttpRequest();
    const proxyUrl = CORS_PROXY + url;
    xhr.open('GET', proxyUrl);
    xhr.onload = function() {
        if (xhr.status === 200) {
            try {
                const data = JSON.parse(xhr.responseText);
                callback(null, data);
            } catch (e) {
                callback('PARSE_ERROR', null);
            }
        } else {
            callback(`HTTP_${xhr.status}`, null);
        }
    };
    xhr.onerror = function() {
        callback('NETWORK_ERROR', null);
    };
    xhr.send();
}

function requestPromise(url) {
    return new Promise((resolve, reject) => {
        request(url, (err, data) => {
            if (err) reject(err);
            else resolve(data);
        });
    });
}

function formatData(apiName, data) {
    if (data.fact) {
        return data.fact;
    } else if (data.message && data.message.includes('http')) {
        return 'IMAGE_URL: ' + data.message;
    } else if (data.value) {
        return data.value;
    } else if (data.results) {
        const user = data.results[0];
        return user.name.first + ' ' + user.name.last + ', ' + user.location.country;
    } else if (data.quote) {
        return data.quote;
    }
    return JSON.stringify(data).substring(0, 120);
}

function addLog(message, isError = false) {
    const output = document.getElementById('consoleOutput');
    const line = document.createElement('div');
    line.className = 'log-line';
    
    const timestamp = new Date().toLocaleTimeString('en-GB', { hour12: false });
    const prefix = `[${timestamp}]`;
    
    if (isError) {
        line.innerHTML = `<span class="log-prefix">${prefix}</span> <span class="log-error">${message}</span>`;
    } else {
        line.innerHTML = `<span class="log-prefix">${prefix}</span> <span class="log-info">${message}</span>`;
    }
    
    output.appendChild(line);
    line.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function clearLog() {
    const output = document.getElementById('consoleOutput');
    output.innerHTML = '';
    addLog('> CONSOLE_CLEARED');
    addLog('> ЗАПУСК ПОСЛЕДОВАТЕЛЬНЫХ ЗАПРОСОВ');
}

function runWithCallbacks() {
    clearLog();
    let index = 0;
    
    function next() {
        if (index >= apiList.length) {
            addLog('> ALL_REQUESTS_COMPLETED_SUCCESSFULLY');
            return;
        }
        
        const api = apiList[index];
        addLog(`> REQ ${index+1}/${apiList.length} : ${api.name}`);
        
        request(api.url, (err, data) => {
            if (err) {
                addLog(`  ERROR: ${err}`, true);
            } else {
                const formatted = formatData(api.name, data);
                addLog(`  RESP: ${formatted.substring(0, 150)}`);
            }
            index++;
            next();
        });
    }
    
    next();
}

function runWithPromises() {
    clearLog();
    
    let chain = Promise.resolve();
    
    apiList.forEach((api, idx) => {
        chain = chain.then(() => {
            addLog(`> REQ ${idx+1}/${apiList.length} : ${api.name}`);
            return requestPromise(api.url);
        }).then(data => {
            const formatted = formatData(api.name, data);
            addLog(`  RESP: ${formatted.substring(0, 150)}`);
        }).catch(err => {
            addLog(`  ERROR: ${err}`, true);
        });
    });
    
    chain.then(() => {
        addLog('> ALL_REQUESTS_COMPLETED_SUCCESSFULLY');
    });
}

async function runWithAsyncAwait() {
    clearLog();
    
    for (let i = 0; i < apiList.length; i++) {
        const api = apiList[i];
        addLog(`> REQ ${i+1}/${apiList.length} : ${api.name}`);
        
        try {
            const data = await requestPromise(api.url);
            const formatted = formatData(api.name, data);
            addLog(`  RESP: ${formatted.substring(0, 150)}`);
        } catch (err) {
            addLog(`  ERROR: ${err}`, true);
        }
    }
    
    addLog('> ALL_REQUESTS_COMPLETED_SUCCESSFULLY');
}

document.getElementById('callbackBtn').addEventListener('click', runWithCallbacks);
document.getElementById('promiseBtn').addEventListener('click', runWithPromises);
document.getElementById('asyncBtn').addEventListener('click', runWithAsyncAwait);

addLog('> XHR_CONSOLE_INITIALIZED');
addLog('> CHOOSE_MODE_TO_START');