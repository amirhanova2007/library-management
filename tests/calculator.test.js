
const test = require("node:test");
const assert = require("node:assert");

const { calculateLateFee } = require("../lib/calculator");
test("Regular book: 4 days late", () => {
    const result = calculateLateFee({
        dueDate: "2026-12-01",
        returnDate: "2026-12-05",
        bookType: "regular"
    });

    assert.deepStrictEqual(result, {
        overdueDays: 4,
        fee: 200,
        status: "late"
    });
});

test("Rare book: 3 days late", () => {
    const result = calculateLateFee({
        dueDate: "2026-12-01",
        returnDate: "2026-12-04",
        bookType: "rare"
    });

    assert.strictEqual(result.fee, 600);
});

test("Book returned on time", () => {
    const result = calculateLateFee({
        dueDate: "2026-12-01",
        returnDate: "2026-12-01",
        bookType: "regular"
    });

    assert.strictEqual(result.fee, 0);
    assert.strictEqual(result.status, "on time");
});

test("Book returned early", () => {
    const result = calculateLateFee({
        dueDate: "2026-12-05",
        returnDate: "2026-12-02",
        bookType: "regular"
    });

    assert.strictEqual(result.overdueDays, 0);
});

test("Regular book reaches maximum fee", () => {
    const result = calculateLateFee({
        dueDate: "2026-12-01",
        returnDate: "2027-04-01",
        bookType: "regular"
    });

    assert.strictEqual(result.fee, 5000);
    assert.strictEqual(result.status, "capped");
});

test("Rare book reaches maximum fee", () => {
    const result = calculateLateFee({
        dueDate: "2026-12-01",
        returnDate: "2027-01-01",
        bookType: "rare"
    });

    assert.strictEqual(result.fee, 5000);
    assert.strictEqual(result.status, "capped");
});
