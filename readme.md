# Project: Resourceful (ABSParents)
<img width="1903" height="912" alt="image" src="https://github.com/user-attachments/assets/314ac61b-6dc1-4da3-a277-55a0c5427fa3" />



This project is a web app that implements a CRUD API for managing a resource.  
The frontend client allows users to post messages, view all posts, edit their posts, delete them, and filter the feed by region.

---

## Resource Definition

The resource for this application is a **Post**.

### Attributes

A Post resource has the following attributes:

- **id**: The unique identifier (Primary Key).  
- **date**: The date the post was created (e.g., "11-20-2025").  
- **author**: The name of the user who created the post.  
- **region**: The geographic region associated with the post (e.g., "Utah", "California").  
- **title**: The title of the post.  
- **post**: The main text content of the post.  
- **owner**: The email address of the user who created the post (used for ownership verification).  

---

## Database Schema

The application uses an **SQLite** database (`posts.db`) with two tables:  
`posts` (to store resource data) and `users` (to store account information).

### CREATE TABLE Queries

```sql
CREATE TABLE posts (
    id INTEGER PRIMARY KEY,
    date TEXT,
    author TEXT,
    region TEXT,
    title TEXT,
    post TEXT,
    owner TEXT
);

CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    firstname TEXT,
    lastname TEXT,
    email TEXT UNIQUE,
    password TEXT,
    region TEXT
);


## REST API Endpoints

The server API provides full CRUD operations, custom filtering, and authentication routes.

---

## Post Resources

### List Posts
**Method:** GET  
**Path:** `/home`  
**Description:** Returns a JSON array of all posts in the database.

---

### Retrieve Single Post
**Method:** GET  
**Path:** `/home/<id>`  
**Description:** Returns a JSON object for the post with the given `id`.

---

### Create Post
**Method:** POST  
**Path:** `/home`  
**Description:** Creates a new post.  
Expects `author`, `title`, and `post` in the request body.  
`date`, `region`, and `owner` are automatically assigned by the server.

---

### Update Post
**Method:** PUT  
**Path:** `/home/<id>`  
**Description:** Updates an existing post specified by its `id`.  
Expects `author`, `title`, and `post`.  
Preserves the original `date`, `region`, and `owner`.

---

### Delete Post
**Method:** DELETE  
**Path:** `/home/<id>`  
**Description:** Deletes an existing post specified by its `id`.

---

### Filter Posts by Region
**Method:** GET  
**Path:** `/home/region/<region_name>`  
**Description:** Returns all posts that match the specified region.

---

### Get My Posts
**Method:** GET  
**Path:** `/home/my-posts`  
**Description:** Returns posts owned by the currently logged-in user.

---

## Authentication Resources

### Register User
**Method:** POST  
**Path:** `/users`  
**Description:** Creates a new user account.  
Expects: `first_name`, `last_name`, `email`, `password`, and `region`.

---

### Authenticate (Login)
**Method:** POST  
**Path:** `/sessions/auth`  
**Description:** Validates credentials and returns a session ID.

---

### Logout
**Method:** DELETE  
**Path:** `/sessions`  
**Description:** Invalidates the current session.
