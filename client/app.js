console.log("connected")
const url = "http://localhost:5000"
let editID = null; 

function load(){
    let createForm = document.getElementById("create_post_form");
    let createHeader = document.getElementById("create_post_header");
    let filterForm = document.getElementById("filter_form");
    let feedHeader = document.getElementById("feed_header");
    
    let loggedOutButtons = document.getElementById("logged_out_buttons");
    let loggedInButtons = document.getElementById("logged_in_buttons"); 
    let myPostsButton = document.getElementById("my_posts_btn");
    
    if(createForm) createForm.style.display = "none";
    if(createHeader) createHeader.style.display = "none";
    if(feedHeader) feedHeader.innerHTML = "Feed:";

    let fetchUrl = url + "/home";

    if (!isLoggedIn()){
        // LOGGED OUT
        if(filterForm) filterForm.style.display = "flex"; 
        if(loggedOutButtons) loggedOutButtons.style.display = "flex"; 
        if(loggedInButtons) loggedInButtons.style.display = "none";   
    } else {
        // LOGGED IN
        if(filterForm) filterForm.style.display = "none"; 
        if(loggedOutButtons) loggedOutButtons.style.display = "none";
        if(loggedInButtons) loggedInButtons.style.display = "flex";   

        let userRegion = localStorage.getItem('userRegion');
        if (userRegion) {
            fetchUrl = url + "/home/region/" + encodeURIComponent(userRegion);
        }

        if (myPostsButton) {
            myPostsButton.innerHTML = "My Posts";
            myPostsButton.onclick = loadMyPosts;
        }
    }

    let feed_div = document.querySelector(".feed")
    feed_div.innerHTML = ""
    reset_form()

    fetch(fetchUrl)
        .then(response => response.json())
        .then(data => {
            data.forEach(post => load_feed(post, false)); 
        })
        .catch(error => console.error("Error:", error));
}

function loadMyPosts(){
    let createForm = document.getElementById("create_post_form");
    let createHeader = document.getElementById("create_post_header");
    let filterForm = document.getElementById("filter_form");
    let myPostsButton = document.getElementById("my_posts_btn");
    let feedHeader = document.getElementById("feed_header"); 

    if(createForm) createForm.style.display = "flex";
    if(createHeader) createHeader.style.display = "block";
    if(filterForm) filterForm.style.display = "none";
    if(feedHeader) feedHeader.innerHTML = "My Posts:";

    if (myPostsButton) {
        myPostsButton.innerHTML = "Back to Feed";
        myPostsButton.onclick = load; 
    }

    let feed_div = document.querySelector(".feed")
    feed_div.innerHTML = ""

    fetch(url + "/home/my-posts", {
        headers: { "Authorization": authorizationHeader() }
    })
        .then(response => response.json())
        .then(data => {
            data.forEach(post => load_feed(post, true)); 
        })
        .catch(error => console.error("Error:", error));
}

function load_feed(post, isEditable){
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

    if (isEditable) {
        div.append(controlsDiv);
    }
}


function load_regional_feed(region) {
    let feed_div = document.querySelector(".feed");
    feed_div.innerHTML = "";

    fetch(url + `/home/region/${encodeURIComponent(region)}`)
        .then(response => response.json())
        .then(data => {
            data.forEach(post => load_feed(post, false)); 
        })
        .catch(error => console.error("Error loading regional feed:", error));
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
                loadMyPosts() 
                reset_form()
            } else {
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
        headers: { "Content-Type": "application/x-www-form-urlencoded" }
    })
    .then(function(response){
        if (response.ok) {
            document.getElementById("user_modal").style.display = "none"; 
            showSuccess("User Registered!"); 
        } else {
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
    if (confirm("Are you sure?")) { 
        fetch(url + "/home/"+id, {
            method: "DELETE",
            headers: { "Content-Type": "application/x-www-form-urlencoded" }
        })
        .then(function(response){
            console.log("Deleted")
            loadMyPosts() 
        })
    }
}

function do_edit(post){
    let postIn = document.querySelector('#post');
    let authorIn = document.querySelector('#author');
    let titleIn = document.querySelector('#title');

    if (postIn) postIn.value = post.post;
    if (authorIn) authorIn.value = post.author;
    if (titleIn) titleIn.value = post.title;

    document.querySelector("#postSubmitButton").innerHTML = "SAVE"
    editID = post.id
    
    window.scrollTo(0, 0);
}

function reset_form(){
    let postIn = document.querySelector('#post');
    let authorIn = document.querySelector('#author');
    let titleIn = document.querySelector('#title');

    if (postIn) postIn.value = "";
    if (authorIn) authorIn.value = "";
    if (titleIn) titleIn.value = "";

    let btn = document.querySelector("#postSubmitButton");
    if(btn) btn.innerHTML = "SUBMIT";
}

function isLoggedIn(){
    var sessionID = localStorage.getItem('sessionID');
    return sessionID !== null && sessionID !== "";
}

function loginUser() {
    let login_email = document.querySelector('#login_input_email').value;
    let login_password = document.querySelector('#login_input_password').value;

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
        if (response.ok) {
            response.json().then(function(data){
                localStorage.setItem('sessionID', data.id);
                if(data.region) localStorage.setItem('userRegion', data.region);
                
                location.reload(); 
            });
        } else {
            response.text().then(function(text){
                alert("Login Failed: " + text);
            });
        }
    })
    .catch(function(err){
        alert("Login Error: " + err.message);
    });
}

function logoutUser() {
    if (typeof delete_session === "function") {
        delete_session();
    }
    localStorage.removeItem('sessionID');
    localStorage.removeItem('userRegion');
    load(); 
    showSuccess("Logged out!");
}

function toggleTheme() {
    let body = document.body;
    body.classList.toggle('dark-mode');
    
    let btn = document.getElementById("theme_toggle");
    let newTheme = "";
    
    if (body.classList.contains('dark-mode')) {
        btn.innerText = "Light Mode";
        newTheme = "dark";
    } else {
        btn.innerText = "Dark Mode";
        newTheme = "light";
    }

    let data = "theme=" + encodeURIComponent(newTheme);
    fetch(url + "/sessions/theme", {
        method: "PUT",
        body: data,
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "Authorization": authorizationHeader()
        }
    });
}

let themeButton = document.getElementById("theme_toggle");
if(themeButton) themeButton.onclick = toggleTheme;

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
if (logoutButton) logoutButton.onclick = logoutUser;

let myPostsButton = document.querySelector("#my_posts_btn");
if (myPostsButton) myPostsButton.onclick = loadMyPosts;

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