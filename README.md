# STB Logger Admin Site

## For Crossroads reviewers

### First ship (18 nov)

What has changed? Well, not as much as I hoped. I wanted to ship before the deadline but didn't have that much time to make changes. Changes are:
- Changed design of line edit wizard (after entering details of the new line).
- Added caching to that page so that unfinished lines are not lost.
- Added redirect when trying to access /new-line/edit without having completed the initial form.
- Revamped line and stop fetching by adding cache.
- Redesigned line preview page: added details and a temporary map that displays a fixed set of data for now.

### Second ship (20 dec)

I've had more time to work on the project, and I've changed almost everything, as I realised that some aspects weren't practical or weren't going to work in future versions. Here's a list of changes:
- I replaced the Firestore database with a PostgreSQL database that allows me to create relations between entities and more easily find associated lines and stops. (I used Prisma ORM for this) For this, a lot of the data structures used had to be rethought. Lines are now no longer uploaded as multiple GPX files, but as one, and they can have multiple variants (e.g. for week days/weekends). I admit AI came up with this idea, but it was very good.
- Then, the editing page when creating a line needed a revamp, as it was mostly temporary. It now has an interactive map with the variant's path and all the available stops, which the user can select and rearrange.
- I added a dedicated page for managing the stop database. Users can add stops or replace the whole database, as well as visualise them.
- I've adjusted the line preview to match the new data structures: users can view details, path and stops for each of a line's variants.

## What is this?
A website to more easily input and manage public transport lines' routes and map representations for use in my Android app, STB Logger. Users can create lines by uploading a zip with GPX files representing the route the bus takes between every two stops.

# Why?
The old method of doing this was painful and time-consuming (using a console application I wrote, LineJSONFormatter) and I was tired of doing it like that. Also, it was very hard to make small changes if, for example, a line was temporarily deviated.

## Hosting it locally

To host the website yourself, clone the repo. Then, create a file named ".env" in the project's root folder and insert your PostgreSQL database URL ana Mapbox token:
```
DATABASE_URL="postgresql://[USER]:[PASSWORD]@[IP]:[PORT]/[DATABASE]"
NEXT_PUBLIC_MAPBOX_TOKEN=[YOUR_TOKEN]
```
After that, install pnpm and run the following command to install all dependencies:
```
pnpm install
```
Before starting the server, you have to update your database to match the site's schema. Do this by running:
```
pnpm dlx prisma db update
```
To start the server, run:
```
pnpm dev
```

## Usage
After firing up the server, before creating lines, you have to populate the stop database by accessing the "Manage stops" page. You can upload .json files structured like this:
```
[
    {
        "id":8667,
        "name":"1 Decembrie 1918",
        "description":"DJ 601A, Ilfov",
        "latitude":44.463207,
        "longitude":25.939009,
        "underground":0
    },
    {
        "id":8670,
        "name":"1 Decembrie 1918",
        "description":"DJ 601A, Ilfov",
        "latitude":44.46327,
        "longitude":25.93847,
        "underground":0
        }
]
```
Then, you can start creating lines. Each line has variants that allow it to have multiple versions for different periods of time. For example, there can be variants for week days, weekends or temporary ones. Variants come in pairs (outbound and inbound) and they each need a path (the GPX file in the new line form).

To create a line, fill the form and you will have to select the stops for each of the variants that are being created alongside it. To create new variants for existing lines, just fill the ID and name of the line in the form.

You can then view your creations by going back to the main page and clicking view on your line. At the top of the page, you will be able to select which variant you want to view.

## Demo
You can test the website here: https://stb-logger-admin-site.vercel.app

Edit page is not implemented yet, so if you click on Edit on the top bar, you will see a blank page. Also, if you press edit on a line's card, nothing will happen. I've only implemented line creation functionality for now.

You have some demo zip fies that contain real lines' GPX files which you can use to create new lines. They are located in the /demo folder.

## AI Usage
I used AI for debugging and sometimes for giving me ideas on how to implement something.

## Screenshots
These are screenshots of the latest version, for older ones, check of the screenshots folder.

<img width="1512" height="827" alt="Screenshot 2026-12-21 at 00 03 14" src="https://github.com/user-attachments/assets/e83b6902-3bc5-4e44-8384-ed86cc7e70d9" />
<img width="1512" height="827" alt="Screenshot 2026-12-21 at 00 03 25" src="https://github.com/user-attachments/assets/9f956660-c94b-4c1e-8ac7-5dfa247123c9" />
<img width="1510" height="827" alt="Screenshot 2026-12-21 at 00 03 34" src="https://github.com/user-attachments/assets/339459e2-8e37-4a80-883d-6f81a93d275c" />
<img width="1512" height="822" alt="Screenshot 2026-12-21 at 00 03 47" src="https://github.com/user-attachments/assets/37f8192c-c7cc-44a1-adb3-4c924ae0c5e9" />
<img width="1509" height="827" alt="Screenshot 2026-12-21 at 00 04 28" src="https://github.com/user-attachments/assets/256b9ea8-28aa-4306-a0f4-3cdd4a3fa129" />
