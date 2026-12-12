
function sendHtml(res, statusCode, html) {
    res.writeHead(statusCode, {
        "Content-Type": "text/html; charset=utf-8"
    });

    res.end(html);
}

function sendJson(res, statusCode, data) {
    res.writeHead(statusCode, {
        "Content-Type": "application/json; charset=utf-8"
    });

    res.end(JSON.stringify(data));
}

async function readBody(req) {
    const chunks = [];
    let totalSize = 0;

    for await (const chunk of req) {
        totalSize += chunk.length;

        if (totalSize > 10 * 1024) {
            const error = new Error("Request body is too large");
            error.statusCode = 413;
            throw error;
        }

        chunks.push(chunk);
    }

    const body = Buffer.concat(chunks).toString("utf8");

    return Object.fromEntries(
        new URLSearchParams(body)
    );
}

function parseQuery(url) {
    return Object.fromEntries(url.searchParams);
}

module.exports = {
    sendHtml,
    sendJson,
    readBody,
    parseQuery
};
