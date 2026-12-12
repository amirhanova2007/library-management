
const http = require("http");
const fs = require("fs/promises");
const path = require("path");

const { calculateLateFee } = require("./lib/calculator");
const { validateInput } = require("./lib/validate");
const {
    saveCalculation,
    getHistory,
    clearHistory
} = require("./lib/storage");

const {
    sendHtml,
    sendJson,
    readBody
} = require("./lib/http-utils");

const PORT = process.env.PORT || 3000;
function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}
function page(title, content) {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>${title}</title>
            <link rel="stylesheet" href="/style.css">
        </head>
        <body>
            <main class="container">
                ${content}
            </main>
        </body>
        </html>
    `;
}

function formPage(values = {}, errors = {}) {
    const errorHtml = Object.entries(errors)
        .map(([field, message]) =>
            `<p class="error">${escapeHtml(field)}: ${escapeHtml(message)}</p>`
        ).join("");

    return page("Library Late Fee Calculator", `
        <h1>Library Late Fee Calculator</h1>
        ${errorHtml}

        <form action="/calculate" method="POST">
            <label for="dueDate">Due date:</label>
            <input type="date" id="dueDate" name="dueDate"
                value="${escapeHtml(values.dueDate)}" required>

            <label for="returnDate">Return date:</label>
            <input type="date" id="returnDate" name="returnDate"
                value="${escapeHtml(values.returnDate)}" required>

            <label for="bookType">Book type:</label>
            <select id="bookType" name="bookType" required>
                <option value="">Choose book type</option>
                <option value="regular"
                    ${values.bookType === "regular" ? "selected" : ""}>
                    Regular
                </option>
                <option value="rare"
                    ${values.bookType === "rare" ? "selected" : ""}>
                    Rare
                </option>
            </select>

            <button type="submit">Calculate fee</button>
        </form>

        <p><a href="/api/history">View history API</a></p>
        <footer>Merey | 253800 | Variant 1</footer>
    `);
}

async function resultPage(input, result) {
    const history = await getHistory(10);

    const historyHtml = history.map(item => `
        <li>
            ${escapeHtml(item.input.bookType)}:
            ${item.result.overdueDays} days,
            ${item.result.fee} KZT
        </li>
    `).join("");

    return page("Calculation Result", `
        <h1>Calculation Result</h1>

        <section class="result">
            <p>Due date: ${escapeHtml(input.dueDate)}</p>
            <p>Return date: ${escapeHtml(input.returnDate)}</p>
            <p>Book type: ${escapeHtml(input.bookType)}</p>

            <h2>Overdue days: ${result.overdueDays}</h2>
            <h2>Fee: ${result.fee} KZT</h2>
            <h2>Status: ${escapeHtml(result.status)}</h2>
        </section>

        <h2>Last 10 calculations</h2>
        <ul>${historyHtml || "<li>No history yet</li>"}</ul>

        <a href="/">Calculate again</a>

        <footer>Merey | 253800 | Variant 1</footer>
    `);
}

const server = http.createServer(async (req, res) => {
    const startTime = Date.now();

    res.on("finish", () => {
        const duration = Date.now() - startTime;

        console.log(
            `${new Date().toISOString()} ${req.method} ${req.url} ${res.statusCode} ${duration}ms`
        );
    });

    const url = new URL(req.url, "http://localhost");
    const method = req.method;
    const pathname = url.pathname;

    try {
        if (pathname === "/" && method === "GET") {
            const html = await fs.readFile(
                path.join(__dirname, "public", "index.html"),
                "utf8"
            );

            return sendHtml(res, 200, html);
        }

        if (pathname === "/style.css" && method === "GET") {
            const css = await fs.readFile(
                path.join(__dirname, "public", "style.css"),
                "utf8"
            );

            res.writeHead(200, {
                "Content-Type": "text/css; charset=utf-8"
            });

            return res.end(css);
        }

        if (pathname === "/calculate" && method === "POST") {
            const rawInput = await readBody(req);
            const validation = validateInput(rawInput);

            if (!validation.ok) {
                return sendHtml(
                    res,
                    400,
                    formPage(rawInput, validation.errors)
                );
            }

            const input = validation.values;
            const result = calculateLateFee(input);

            await saveCalculation(input, result);

            const html = await resultPage(input, result);

            return sendHtml(res, 200, html);
        }
        if (pathname === "/api/calculate" && method === "GET") {
            const rawInput = Object.fromEntries(url.searchParams);
            const validation = validateInput(rawInput);

            if (!validation.ok) {
                return sendJson(res, 400, {
                    error: "ValidationError",
                    details: validation.errors
                });
            }

            const input = validation.values;
            const result = calculateLateFee(input);

            const record = await saveCalculation(input, result);

            return sendJson(res, 200, {
                input,
                result,
                calculatedAt: record.createdAt
            });
        }
        if (pathname === "/api/history" && method === "GET") {
            const rawLimit = url.searchParams.get("limit");
            const limit = rawLimit === null ? 20 : Number(rawLimit);

            if (
                !Number.isInteger(limit) ||
                limit < 1 ||
                limit > 100
            ) {
                return sendJson(res, 400, {
                    error: "Invalid limit. Use a number from 1 to 100."
                });
            }

            const history = await getHistory(limit);

            return sendJson(res, 200, history);
        }

        if (pathname === "/api/history" && method === "DELETE") {
            await clearHistory();

            res.writeHead(204);
            return res.end();
        }
        if (pathname === "/about" && method === "GET") {
            return sendHtml(res, 200, page("About", `
                <h1>About My Project</h1>
                <p>Project: Library and Book Loans</p>
                <p>Variant: 1</p>
                <p>Student name: Amirkhanova Merey</p>
                <p>Student ID: 253800</p>
            `));
        }
        const allowedMethods = {
            "/": ["GET"],
            "/style.css": ["GET"],
            "/calculate": ["POST"],
            "/api/calculate": ["GET"],
            "/api/history": ["GET", "DELETE"],
            "/about": ["GET"]
        };

        if (allowedMethods[pathname]) {
            res.writeHead(405, {
                "Allow": allowedMethods[pathname].join(", ")
            });

            return res.end("Method Not Allowed");
        }
        if (pathname.startsWith("/api/")) {
            return sendJson(res, 404, {
                error: "Not Found"
            });
        }

        return sendHtml(res, 404, page("404", `
            <h1>404 - Page Not Found</h1>
            <a href="/">Go home</a>
        `));

    } catch (error) {
        if (res.writableEnded) return;

        if (error.statusCode === 413) {
            if (pathname.startsWith("/api/")) {
                return sendJson(res, 413, {
                    error: "Request body is too large"
                });
            }

            return sendHtml(res, 413, page("413", `
                <h1>413 - Request Too Large</h1>
                <a href="/">Go back</a>
            `));
        }

        console.error(error);

        if (pathname.startsWith("/api/")) {
            return sendJson(res, 500, {
                error: "Internal Server Error"
            });
        }

        return sendHtml(res, 500, page("500", `
            <h1>500 - Internal Server Error</h1>
        `));
    }
});

server.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
