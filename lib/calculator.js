
function calculateLateFee({ dueDate, returnDate, bookType }) {
    const due = new Date(dueDate + "T00:00:00Z");
    const returned = new Date(returnDate + "T00:00:00Z");

    if (
        Number.isNaN(due.getTime()) ||
        Number.isNaN(returned.getTime())
    ) {
        throw new Error("Invalid date");
    }

    const difference = returned - due;

    const overdueDays = Math.max(
        0,
        Math.floor(difference / (1000 * 60 * 60 * 24))
    );

    const dailyRate = bookType === "rare" ? 200 : 50;

    const rawFee = overdueDays * dailyRate;

    const fee = Math.min(rawFee, 5000);

    let status;

    if (overdueDays === 0) {
        status = "on time";
    } else if (rawFee >= 5000) {
        status = "capped";
    } else {
        status = "late";
    }

    return {
        overdueDays,
        fee,
        status
    };
}

module.exports = { calculateLateFee };
