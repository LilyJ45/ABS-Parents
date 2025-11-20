from flask import Flask, jsonify, request, g
from passlib.hash import bcrypt
from session_store import SessionStore
from db import DB
from datetime import date 

app = Flask(__name__)

@app.before_request
def before_request_function():
    if request.method == "OPTIONS":
        response = app.response_class("", status=204)
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Methods"] = "GET,POST,PUT,DELETE,OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
        return response
    load_session_data()

@app.after_request
def after_request_func(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET,POST,PUT,DELETE,OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    return response

@app.route("/home", methods=["GET"])
def get_feed():
    db = DB("posts.db")
    feed = db.readAllRecords()
    return jsonify(feed), 200, {"Access-Control-Allow-Origin":"*"}

@app.route("/home/my-posts", methods=["GET"])
def get_my_posts():
    db = DB("posts.db")
    user_email = g.session_data.get("user_id")
    
    if not user_email:
        return "Unauthorized", 401, {"Access-Control-Allow-Origin":"*"}

    my_posts = db.getPostsByOwner(user_email)
    return jsonify(my_posts), 200, {"Access-Control-Allow-Origin":"*"}

@app.route("/home/<int:id>", methods=["GET"])
def get_single_post(id):
    db = DB("posts.db")
    post = db.readOneRecord(id)
    if post:
        return jsonify(post), 200, {"Access-Control-Allow-Origin":"*"}
    else:
        return jsonify({"error": "Post not found"}), 404, {"Access-Control-Allow-Origin":"*"}

@app.route("/home", methods=["POST"])
def create_post():
    db = DB("posts.db")
    
    user_email = g.session_data.get("user_id")
    if not user_email:
        return "Unauthorized", 401, {"Access-Control-Allow-Origin":"*"}
        
    user = db.getUserByEmail(user_email)
    if not user:
        return "User not found", 404, {"Access-Control-Allow-Origin":"*"}
    
    region = user['region']
    today = date.today().strftime("%m-%d-%Y") 
    
    print(request.form)
    d = {"date": today, 
         "author": request.form['author'],
        "region": region,
        "title": request.form['title'],
        "post": request.form['post'],
        "owner": user_email 
        }
    db.saveRecord(d)
    return "Created", 201, {"Access-Control-Allow-Origin":"*"}

@app.route("/home/<int:id>", methods=["PUT"])
def edit_post(id):
    db = DB("posts.db")
    original_post = db.readOneRecord(id)
    if not original_post:
        return "Post not found", 404, {"Access-Control-Allow-Origin":"*"}
    
    region = original_post['region']
    post_date = original_post['date'] 

    print(request.form)
    d = {"date": post_date, 
         "author": request.form['author'],
        "region": region, 
        "title": request.form['title'],
        "post": request.form['post']
        }
    db.editRecord(id, d)
    return "Edited", 200, {"Access-Control-Allow-Origin":"*"}

@app.route("/home/<int:id>", methods=["DELETE"])
def delete_post(id):
    print("I am deleteing the post: ", id)
    db = DB("posts.db")
    db.deleteRecord(id)
    return "Deleted", 200, {"Access-Control-Allow-Origin":"*"}

@app.route("/home/region/<region_name>", methods=["GET"])
def get_feed_by_region(region_name):
    db = DB("posts.db")
    all_posts = db.readAllRecords()
    filtered_posts = [post for post in all_posts if post['region'].lower() == region_name.lower()]
    return jsonify(filtered_posts), 200, {"Access-Control-Allow-Origin":"*"}

@app.route("/users", methods=["GET"])
def get_users():
    db = DB("posts.db")
    users = db.readAllUsers()
    return jsonify(users), 200, {"Access-Control-Allow-Origin":"*"}

@app.route("/users", methods=["POST"])
def create_user():
    db = DB("posts.db")
    print(request.form)
    d = {"first_name": request.form['first_name'],
        "last_name": request.form['last_name'],
        "email": request.form['email'],
        "password": request.form['password'],
        "region": request.form['region'] 
        }
    
    if db.getUserPasswordByEmail(request.form['email']) is None:
        db.saveUser(d)
        return "Created", 201, {"Access-Control-Allow-Origin":"*"}
    else:
        return "User already exists", 409, {"Access-Control-Allow-Origin":"*"}

session_store = SessionStore()

def load_session_data():
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith('Bearer '):
        session_id = auth_header.removeprefix('Bearer ')
    else:
        session_id = None

    if session_id:
        session_data = session_store.get_session_data(session_id)
        print("The session data is ", session_data)
    else:
        session_data = None

    if session_id == None or session_data==None:
        session_id = session_store.create_session()
        session_data = session_store.get_session_data(session_id)

    g.session_id = session_id
    g.session_data = session_data
    print(f'I loaded the session data {g.session_id}')

@app.route("/sessions", methods = ["GET"])
def retrieveSession():
    return jsonify({
        "id": g.session_id,
        "data": g.session_data
    }), 200, {"Access-Control-Allow-Origin": "*"}

@app.route("/sessions", methods = ["DELETE"])
def deleteSessionData():
    if "id" in g.session_data:
        del g.session_data["id"]
    return "Deleted", 200, {"Access-Control-Allow-Origin": "*"}

@app.route("/sessions/theme", methods=["PUT"])
def set_theme():
    theme = request.form.get("theme")
    g.session_data["theme"] = theme
    return "Theme Saved", 200, {"Access-Control-Allow-Origin": "*"}

@app.route("/sessions/auth", methods = ["POST"])
def validateUser():
    email = request.form["email"]
    password = request.form["password"]
    print(f'the email is {email} the password is {password}')

    t = DB('posts.db')
    valid = t.validatePassword(email, password)
    if valid:
        g.session_data["user_id"] = email
        print ("I just set the g.session_data to ", g.session_data)
        
        user = t.getUserByEmail(email)
        region = user['region'] if user else ""

        return jsonify({
            "msg": "Valid email",
            "id": g.session_id,
            "region": region 
        }), 200, {"Access-Control-Allow-Origin": "*"}
    else:
        return "Invalid login credentials", 401, {"Access-Control-Allow-Origin": "*"}


@app.errorhandler(404)
def not_found(error):
    return "<h1>Not Found</h1>" \
    "<p>The requested URL was not found on the server.</p>", 404

def main():
    app.run()

if __name__ == "__main__":
    main()