
function validateInput(input) {
    const errors = {};
    const values = {};
    if (!input.dueDate) {
        errors.dueDate = "Due date is required";
    } else if (isNaN(Date.parse(input.dueDate)) ||
               !/^\d{4}-\d{2}-\d{2}$/.test(input.dueDate)) {
        errors.dueDate = "Invalid due date";
    } else {
        values.dueDate = input.dueDate;
    }
    if (!input.returnDate) {
        errors.returnDate = "Return date is required";
    } else if (isNaN(Date.parse(input.returnDate)) ||
               !/^\d{4}-\d{2}-\d{2}$/.test(input.returnDate)) {
        errors.returnDate = "Invalid return date";
    } else {
        values.returnDate = input.returnDate;
    }
    if (!["regular", "rare"].includes(input.bookType)) {
        errors.bookType = "Book type must be regular or rare";
    } else {
        values.bookType = input.bookType;
    }

    return {
        ok: Object.keys(errors).length === 0,
        values,
        errors
    };
}

module.exports = { validateInput };
