# CS208 Full Stack Final Project - Downtown Donuts Application

* Name: Luke Lofton

* GitHub: <https://github.com/lukelofton-eng>
* Repo: <https://github.com/lukelofton-eng/14.01-Final-Project>

* Term: Fall 2026

## Project Description

This is my full-stack application for CS208, built with Node.js for **Downtown Donuts**, a family-owned donut and coffee shop serving the downtown community since 1992. I built a responsive prototype web application that showcases the menu, links to online ordering services (UberEats, DoorDash, and GrubHub), shares the shop's history, and includes a customer comments board. The application uses Express and Pug for the backend and views, with MariaDB (MySQL) for persistent storage. Please read the following instructions carefully because some of the setup only needs to be done once.

## Install the Database

To set up the database, run the `install_db.sh` script in the `setup_scripts` directory. This script will install MariaDB, start the server running, and prompt you to secure the installation. You only need to run this script once per Codespace.

```
chmod +x ./setup_scripts/install_db.sh
./setup_scripts/install_db.sh

```

Use the following answers for the prompts so they match the database connection in `bin/db.js`:

* Switch to unix_socket authentication \[Y/n\] n

* Change the root password? \[Y/n\] Y

  * Set the password to 12345

* Remove anonymous users? \[Y/n\] Y

* Disallow root login remotely? \[Y/n\] Y

* Remove test database and access to it? \[Y/n\] Y

* Reload privilege tables now? \[Y/n\] Y

## Create the Database Tables

Create the initial tables and the `comments` table by running the following commands:

```
sudo mysql -u root -p < ./setup_scripts/create_demo_table.sql
sudo mysql -u root -p < ./setup_scripts/comments_table.sql

```

## Install Dependencies

Install the required dependencies using npm:

```
npm install

```

## Run the Application

Start the application using the following command:

```
npm start

```

## Access the Application

On Codespaces, you can access the application by forwarding port 3000. Open the forwarded port in your browser to view the application (or visit `http://localhost:3000` locally).

## Setup Instructions

If you are cloning this repository fresh onto a new machine or Codespace, follow these steps end-to-end:

1. Clone the repository:

   ```
   git clone https://github.com/lukelofton-eng/14.01-Final-Project
   cd 14.01-Final-Project
   
   ```

2. Run `./setup_scripts/install_db.sh` and confirm MariaDB is active with `sudo service mariadb status`.

3. Run both SQL scripts (`create_demo_table.sql` and `comments_table.sql`) against MariaDB.

4. Run `npm install` and then `npm start`.

5. Open port `3000` in your browser and navigate across `/`, `/menu`, `/about`, and `/comments`.

## Design Decisions

* **Brand Palette & Typography:** Followed the Downtown Donuts style guide using Dark Green (`#10291D`) and Saffron (`#F7C64A`) for brand sections and accents, Seasalt (`#F7F7F7`) with Black (`#000000`) text for content areas, `Italianno` only for the *Downtown Donuts* title mark, and `Montserrat` for headings and body text.

* **Hand-Written Responsive CSS:** Built all layouts in `public/stylesheets/style.css` using hand-written Flexbox, CSS Grid, and media queries without any CSS frameworks, supporting mobile, tablet, and desktop viewports.

* **Clear Menu & Ordering Access:** Included links to UberEats, DoorDash, and GrubHub alongside the donut, coffee size (`SM`, `MD`, `LG`), add-on, and breakfast offerings so visitors can browse and order easily.

* **Accessible Semantic Markup:** Used semantic HTML landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`), paired `<label>` elements with form controls, supported keyboard navigation (`Tab`, `Enter`, and `Escape` for closing the mobile menu), and avoided exposing raw error stack traces to users.

## Edge Cases

* **Unreachable Server or Database:** If the server is stopped or the database query fails, the backend logs the error on the server while returning friendly status messages, and `public/javascripts/main.js` catches `fetch` failures to show a clear message without crashing the page or displaying raw stack traces.

* **Whitespace-Only Input:** Both client-side checks and server-side `.trim()` validation reject empty or whitespace-only names and comments before saving to the database.

* **Extremely Long Input (e.g., 10,000 Characters):** Input fields enforce `maxlength` on the front end and strict character-length validation on the server (`80` characters for author name, `600` characters for comment text) matched to the database column sizes.

* **Rapid Double-Clicks:** Submitting the comment form sets a guard flag and disables the submit button while the request is in progress so rapid double-clicks do not create duplicate comments.

## Challenges & Learnings

* **\[Preventing Whitespace-Only Comments and Double-Submit Duplicates\]:** \[Early in testing the comments form, I relied mostly on HTML required and maxlength attributes, which still allowed users to submit strings made only of spaces or accidentally post duplicate comments when clicking the submit button quickly. Checking only value.length > 0 on the server didn't catch whitespace-only text either. I fixed this by trimming inputs with .trim() and validating length on both the client and server before inserting into MariaDB, and by adding an isSubmitting flag plus a disabled state on the submit button until the request finishes.\]

* **\[Keeping Pagination and Error Handling Friendly Across Routes\]:** \[At first, I only handled errors inside individual route callbacks and let invalid ?page= values pass straight into SQL queries, which caused awkward edge cases when navigating pages or when the database wasn't ready. Moving error handling into centralized Express middleware—returning friendly messages without raw stack traces—and clamping the requested page number between 1 and totalPages based on a COUNT(*) query made pagination and error states much more reliable.\]

## Citations

* MDN Web Docs (Express/Node, CSS Grid & Flexbox, ARIA & Keyboard Accessibility): <https://developer.mozilla.org/>

* Express & `mysql2` Documentation: <https://expressjs.com/> and <https://sidorares.github.io/node-mysql2/docs>

* Pug Documentation: <https://pugjs.org/>

* Google Fonts (`Italianno` and `Montserrat`): <https://fonts.google.com/>