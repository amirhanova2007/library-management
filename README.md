# Library Management System

## Project Description
This project is a Library Late Fee Calculator developed for Web Technologies 2.

The application calculates the late return fee for library books based on the due date, return date, and book type.

## Features
- Calculate overdue days.
- Calculate late fees for regular and rare books.
- Maximum late fee is 5000 KZT.
- Display calculation results.
- Save calculation history in a JSON file.
- View and clear calculation history.
- Validate user input.
- Handle HTTP errors.

## Late Fee Rules
- Regular book: 50 KZT per day.
- Rare book: 200 KZT per day.
- Maximum fee: 5000 KZT.

## Technologies
- Node.js
- JavaScript
- HTML
- CSS
- JSON
- Built-in HTTP module

## Installation and запуск

1. Install Node.js.
2. Open the project folder in the terminal.
3. Run:

```bash
npm install
```

4. Start the server:

```bash
npm start
```

5. Open the application:

```text
http://localhost:3000
```

## Testing

Run the tests with:

```bash
npm test
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | Main page |
| POST | /calculate | Calculate late fee |
| GET | /api/calculate | Calculate using query parameters |
| GET | /api/history | View calculation history |
| DELETE | /api/history | Clear calculation history |
| GET | /about | About the project |

## Student Information
- Student: AMIRKHANOVA ,EREY
- Student ID: 253800
- Variant: 1