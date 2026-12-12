
const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

const historyPath = path.join(
    __dirname,
    "..",
    "data",
    "history.json"
);
let writeQueue = Promise.resolve();

async function readHistory() {
    try {
        const data = await fs.readFile(historyPath, "utf8");
        return JSON.parse(data);
    } catch (error) {
        if (error.code === "ENOENT") {
            return [];
        }

        throw error;
    }
}

function addToQueue(task) {
    const operation = writeQueue.then(task, task);
    writeQueue = operation.catch(() => {});
    return operation;
}

async function saveCalculation(input, result) {
    return addToQueue(async () => {
        const history = await readHistory();

        const record = {
            id: crypto.randomUUID(),
            input,
            result,
            createdAt: new Date().toISOString()
        };

        history.push(record);

        await fs.writeFile(
            historyPath,
            JSON.stringify(history, null, 2),
            "utf8"
        );

        return record;
    });
}

async function getHistory(limit = 20) {
    const history = await readHistory();

    return history
        .slice()
        .reverse()
        .slice(0, limit);
}

async function clearHistory() {
    return addToQueue(async () => {
        await fs.writeFile(historyPath, "[]", "utf8");
    });
}

module.exports = {
    saveCalculation,
    getHistory,
    clearHistory
};
