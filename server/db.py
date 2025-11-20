import sqlite3
from passlib.hash import bcrypt

def dict_factory(cursor, row):
    fields = []
    # Extract column names from cursor description
    for column in cursor.description:
        fields.append(column[0])

    # Create a dictionary where keys are column names and values are row values
    result_dict = {}
    for i in range(len(fields)):
        result_dict[fields[i]] = row[i]

    return result_dict

class DB:
    def __init__(self, dbfilename):
        self.dbfilename = dbfilename
        self.connection = sqlite3.connect(dbfilename)
        self.cursor = self.connection.cursor()
        # Auto-create tables if they don't exist (Handles fresh start)
        self.create_tables()

    def create_tables(self):
        self.cursor.execute("""
            CREATE TABLE IF NOT EXISTS posts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                date TEXT,
                author TEXT,
                region TEXT,
                title TEXT,
                post TEXT,
                owner TEXT
            )
        """)
        self.cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                firstname TEXT,
                lastname TEXT,
                email TEXT UNIQUE,
                password TEXT,
                region TEXT
            )
        """)
        self.connection.commit()

    def readAllRecords(self):
        self.cursor.execute("SELECT * FROM posts")
        rows = self.cursor.fetchall()
        all = []
        for row in rows:
            d = dict_factory(self.cursor, row)
            all.append(d)
        return all
    
    def readOneRecord(self, id):
        self.cursor.execute("SELECT * FROM posts WHERE id = ?", [id])
        row = self.cursor.fetchone()
        if row:
            return dict_factory(self.cursor, row)
        return None

    # --- UPDATED: Now saves the 'owner' (email) ---
    def saveRecord(self, record):
        data = [record["date"], record["author"], record["region"], record["title"], record["post"], record["owner"]]
        self.cursor.execute("INSERT INTO posts (date, author, region, title, post, owner) VALUES (?, ?, ?, ?, ?, ?);", data)
        self.connection.commit()

    # --- NEW: Get posts for specific owner ---
    def getPostsByOwner(self, owner_email):
        data = [owner_email]
        self.cursor.execute("SELECT * FROM posts WHERE owner = ?", data)
        rows = self.cursor.fetchall()
        posts = []
        for row in rows:
            d = dict_factory(self.cursor, row)
            posts.append(d)
        return posts
    # -----------------------------------------

    def deleteRecord(self, id): 
        self.cursor.execute("DELETE FROM posts WHERE id = ?;", [id])
        self.connection.commit()

    def editRecord(self, id, record):
        data = [record["date"], record["author"], record["region"], record["title"], record["post"], id]
        self.cursor.execute("UPDATE posts SET date =?, author=?, region =?, title =?, post=? WHERE id = ?;", data)
        self.connection.commit()

    def validatePassword(self, email, password):
        stored_password = self.getUserPasswordByEmail(email)
        if stored_password is not None:
            if bcrypt.verify(password, stored_password[0]):
                return True
        return False
    
    def getUserPasswordByEmail(self, email):
        data = [email]
        self.cursor.execute("SELECT password FROM users WHERE email = ?", data)
        return self.cursor.fetchone()

    def getUserByEmail(self, email):
        data = [email]
        self.cursor.execute("SELECT * FROM users WHERE email = ?", data)
        row = self.cursor.fetchone()
        if row:
            return dict_factory(self.cursor, row)
        return None

    def userExists(self,email):
        data = [email]
        self.cursor.execute("SELECT * FROM users WHERE email =?",[data])
        rows = self.cursor.fetchone()
        return len(rows) > 0
    
    def saveUser(self, record):
        plaintext_password = record["password"]
        encrypted_password = bcrypt.hash(plaintext_password)
        data = [record["first_name"], record["last_name"], record["email"], encrypted_password, record["region"]]
        self.cursor.execute("INSERT INTO users (firstname, lastname, email, password, region) VALUES (?,?,?,?,?)", data)
        self.connection.commit()
    
    def readAllUsers(self):
        self.cursor.execute("SELECT * FROM users")
        rows = self.cursor.fetchall()
        users = []
        for row in rows:
            d = dict_factory(self.cursor, row)
            users.append(d)
        return users

    def close(self):
        self.connection.close()

if __name__ == "__main__":
    db = DB("posts.db")
    db.readAllRecords()