# Teamflow HR

A responsive HR dashboard built with HTML, CSS and vanilla JavaScript. Explore a team of 32 fictional employees across five departments, with 14 days of attendance and seven leave requests.

## Run locally

Open `index.html` in a modern browser. No dependencies, login, API keys or build step are required. For consistent browser storage, run `python -m http.server 8000` inside the project folder and visit [localhost](http://localhost:8000).

## Try the demo

1. Add an employee and find them in **Employees** by name, role, email or employee ID.
2. In **Attendance**, mark them present today.
3. Open **Leave requests** and request leave for the same date. Approve it and check the updated dashboard totals.
4. Reopen and reject the request. The original attendance entry returns.
5. Filter a table and choose **Export CSV** to download the matching rows.
6. Use **Reset demo data** to restore sample records relative to the current date.

Approved leave covers both the first and last day of a request. The dashboard includes calendar days, including weekends. New days start unmarked. Reload the page after midnight to advance the date.

## GitHub Pages

Create a repository named `teamflow-hr`. Upload the extracted files so `index.html` is at the repository root. Commit to `main`, then select the main branch and root directory as the Pages publishing source. No build command is needed.

## Project files

- `index.html` defines the workspace and dialog.
- `style.css` contains the responsive layout, tables and charts.
- `app.js` generates sample data, renders the views and handles updates.
- `test.cjs` checks employee changes, CSV filtering, leave decisions, attendance and reset. Run `node test.cjs` with Node.js 18 or later. It uses stand-ins for browser APIs and does not test layout.

## Data and privacy

This is a portfolio demo. Data stays in the current browser's local storage under `teamflow.demo.v1`. Each visitor has a separate copy. There is no authentication, server database, access control or shared HR account. Use fictional records only. Resetting replaces local edits, and deleting an employee removes their linked records.
