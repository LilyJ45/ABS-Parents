console.log("connected")
const url = "http://localhost:5000"
let editID = null; 

function load(){
    let createForm = document.getElementById("create_post_form");
    let filterForm = document.getElementById("filter_form");
    let loggedOutButtons = document.getElementById("logged_out_buttons");
    let logoutButton = document.getElementById("logout");
    
    // Default URL (fetch all posts)
    let fetchUrl = url + "/home";

    if (!isLoggedIn()){
        // LOGGED OUT STATE
        if(createForm) createForm.style.display = "none";
        if(filterForm) filterForm.style.display = "flex"; // Show Filter
        if(loggedOutButtons) loggedOutButtons.style.display = "block";
        if(logoutButton) logoutButton.style.display = "none";
    } else {
        // LOGGED IN STATE
        if(createForm) createForm.style.display = "flex";
        if(filterForm) filterForm.style.display = "none"; // Hide Filter
        if(loggedOutButtons) loggedOutButtons.style.display = "none";
        if(logoutButton) logoutButton.style.display = "block";

        // Change URL to fetch ONLY the user's region
        let userRegion = localStorage.getItem('userRegion');
        if (userRegion) {
            console.log("Fetching feed for region:", userRegion);
            fetchUrl = url + "/home/region/" + encodeURIComponent(userRegion);
        }
    }

    //blank out feed div
    let feed_div = document.querySelector(".feed")
    feed_div.innerHTML = ""
    
    reset_form()

    fetch(fetchUrl)
        .then(function(response){
            return response.json(); 
        })
        .then(function(data){
            console.log(data)
            data.forEach(post => load_feed(post));
        })
        .catch(function(error){
            console.error("Error:", error);
        });
}

function load_feed(post){
    let feed_div = document.querySelector(".feed");
    let div = document.createElement("article");

    let titleH2 = document.createElement("h2");
    titleH2.innerHTML = post.title;

    let infoDiv = document.createElement("div");
    infoDiv.className = "post-info"; 

    let authorP = document.createElement("p");
    authorP.innerHTML = `By: ${post.author}`;
    
    let dateP = document.createElement("p");
    dateP.innerHTML = post.date;
    
    let regionP = document.createElement("p");
    regionP.innerHTML = `Region: ${post.region}`;

    infoDiv.append(authorP);
    infoDiv.append(dateP);
    infoDiv.append(regionP);

    let postDescriptionp = document.createElement("p");
    postDescriptionp.innerHTML = post.post;

    // Create the controls div, but don't append it yet
    let controlsDiv = document.createElement("div");
    controlsDiv.className = "post-controls"; 

    let editButton = document.createElement("p");
    editButton.innerHTML = "✏️";
    editButton.onclick = function() {
        do_edit(post);
    };

    let deleteButton = document.createElement("p");
    deleteButton.innerHTML = "🗑️";
    deleteButton.onclick = function() {
        do_delete(post.id);
    };

    controlsDiv.append(editButton);
    controlsDiv.append(deleteButton);

    feed_div.prepend(div);

    div.append(titleH2);
    div.append(infoDiv);
    div.append(postDescriptionp);

    // Only append controls if logged in
    if (isLoggedIn()) {
        div.append(controlsDiv);
    }
}

function load_regional_feed(region) {
    let feed_div = document.querySelector(".feed");
    feed_div.innerHTML = "";

    fetch(url + `/home/region/${encodeURIComponent(region)}`)
        .then(function(response){
            return response.json();
        })
        .then(function(data){
            console.log(data);
            data.forEach(post => load_feed(post));
        })
        .catch(function(error){
            console.error("Error loading regional feed:", error);
        });
}

function addNewPost(){
    if (!isLoggedIn()){
        alert("Please login first")
        return;
    }
    
    let authorInput = document.querySelector('#author');
    let titleInput = document.querySelector('#title');
    let postInput = document.querySelector('#post');

    if (!authorInput || !titleInput || !postInput) {
        console.error("One or more input fields are missing from the DOM");
        return;
    }

    let author = authorInput.value;
    let title = titleInput.value;
    let post = postInput.value;

    let data = "author="+encodeURIComponent(author)
    data += "&title="+encodeURIComponent(title)
    data += "&post="+encodeURIComponent(post)

    let submit_method = "POST"
    const button_text = document.querySelector("#postSubmitButton").innerHTML
    let urladd = url + "/home"
    if (button_text == "SAVE"){
        submit_method = "PUT"
        urladd = url + "/home/" + editID
    }

    fetch(urladd, {
        method: submit_method,
        body: data,
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "Authorization": authorizationHeader() 
        }
    })
        .then(function(response){
            if (response.ok) {
                console.log("Saved")
                load()
            } else {
                console.log("Error saving post");
                response.text().then(text => alert("Failed to save: " + text));
            }
        })
        .catch(function(error){
            alert("Error: " + error.message);
        });
}

function registerUser(){
    let first_name = document.querySelector('#user_input_fname').value;
    let last_name = document.querySelector('#user_input_lname').value;
    let email = document.querySelector('#user_input_email').value;
    let password = document.querySelector('#user_input_password').value;
    let region = document.querySelector('#user_input_region').value;

    console.log("Registering:", first_name, last_name, email, region);

    let data = "first_name="+encodeURIComponent(first_name)
    data += "&last_name="+encodeURIComponent(last_name)
    data += "&email="+encodeURIComponent(email)
    data += "&password="+encodeURIComponent(password)
    data += "&region="+encodeURIComponent(region)

    let submit_method = "POST"
    let addurl = url+"/users"

    fetch(addurl, {
        method: submit_method,
        body: data,
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        }
    })
    .then(function(response){
        if (response.ok) {
            console.log("User Saved");
            document.getElementById("user_modal").style.display = "none"; 
            showSuccess("User Registered!"); 
        } else {
            console.log("Error saving user");
            response.text().then(text => alert(text));
        }
    })
    .catch(function(error){
        alert("Error: " + error.message);
    });
}

function do_delete(id){
    if (!isLoggedIn()){
        alert("Please login first")
        return;
    }
    console.log("you are going to delete post: ", id)
    
    if (confirm("Are you sure?")) { 
        fetch(url + "/home/"+id, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            }
        })
        .then(function(response){
            console.log("Deleted")
            load()
        })
    } else {
        console.log("Delete canceled")
    }
}

function do_edit(post){
    console.log("you are going to edit post: ", post.id)
    
    let postIn = document.querySelector('#post');
    let authorIn = document.querySelector('#author');
    let titleIn = document.querySelector('#title');

    if (postIn) postIn.value = post.post;
    if (authorIn) authorIn.value = post.author;
    if (titleIn) titleIn.value = post.title;

    document.querySelector("#postSubmitButton").innerHTML = "SAVE"
    editID = post.id
}

function reset_form(){
    let postIn = document.querySelector('#post');
    let authorIn = document.querySelector('#author');
    let titleIn = document.querySelector('#title');

    if (postIn) postIn.value = "";
    if (authorIn) authorIn.value = "";
    if (titleIn) titleIn.value = "";

    document.querySelector("#postSubmitButton").innerHTML = "SUBMIT"
}

function isLoggedIn(){
    var sessionID = localStorage.getItem('sessionID');
    return sessionID !== null && sessionID !== "";
}

// --- UPDATED: Login function with error handling ---
function loginUser() {
    console.log("log the user in here");
    let login_email = document.querySelector('#login_input_email').value;
    let login_password = document.querySelector('#login_input_password').value;
    console.log("Your email is " + login_email);

    var data = "email=" + encodeURIComponent(login_email);
    data += "&password=" + encodeURIComponent(login_password);

    fetch(url + "/sessions/auth", {
        body: data,
        method: "POST",
        headers: {
            "Authorization": authorizationHeader(), 
            "Content-Type": "application/x-www-form-urlencoded"
        }
    })
    .then(function(response){
        // Check if the request was successful (Status 200-299)
        if (response.ok) {
            response.json().then(function(data){
                console.log("The data is ", data);
                localStorage.setItem('sessionID', data.id);
                
                if(data.region) {
                    localStorage.setItem('userRegion', data.region);
                }

                showSuccess("logged in!")
                document.getElementById("login_modal").style.display = "none";
                load()
            });
        } else {
            // If failed (e.g., 401), get the error message as TEXT, not JSON
            response.text().then(function(text){
                alert("Login Failed: " + text);
                // Don't close the modal, let them retry
            });
        }
    })
    .catch(function(err){
        console.error(err);
        alert("Login Error: " + err.message);
    });
}
// --------------------------------------------------

function logoutUser() {
    console.log("Logout clicked"); 
    
    if (typeof delete_session === "function") {
        delete_session();
    }

    localStorage.removeItem('sessionID');
    localStorage.removeItem('userRegion');

    load(); 
    showSuccess("Logged out!");
}

function showSuccess(message) {
    let modal = document.getElementById("success_modal");
    let content = modal.querySelector(".success-content");
    if (content) {
        content.innerText = message;
    }
    modal.style.display = "block";
    setTimeout(() => {
        modal.style.display = "none";
    }, 2000);
}

// EVENT LISTENERS
let postButton = document.querySelector("#postSubmitButton")
postButton.onclick = addNewPost

let createUserButton = document.querySelector("#createuser")
createUserButton.onclick = function() {
    document.getElementById("user_modal").style.display = "block";
};

let loginButton = document.querySelector("#login")
loginButton.onclick = function() {
    document.getElementById("login_modal").style.display = "block";
};

let logoutButton = document.querySelector("#logout");
if (logoutButton) {
    logoutButton.onclick = logoutUser;
}

document.querySelector("#close-user-modal").onclick = function () {
    document.getElementById("user_modal").style.display = "none";
};

document.querySelector("#close-login-modal").onclick = function () {
    document.getElementById("login_modal").style.display = "none";
};

document.querySelector("#user_submit_button").onclick = registerUser;
document.querySelector("#login_submit_button").onclick = loginUser;

let filterButton = document.querySelector("#filterSubmitButton")
filterButton.onclick = function() {
    let selectedRegion = document.querySelector('#regionFilter').value;
    load_regional_feed(selectedRegion);
};

load()