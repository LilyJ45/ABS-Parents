console.log("connected")
const url = "http://localhost:5000"

// function load(){
//     if (!isLoggedIn()){
//         alert("Please login first")
//         return;
//     }
//     //blank out feed div
//     let feed_div = document.querySelector(".feed")
//     feed_div.innerHTML = ""
//     reset_form()

//     fetch(url + "/home")
//         .then(function(response){
//             response.json()
//                 .then(function(data){
//                     console.log(data)
//                     data.forEach(post => load_feed(post));
//     })
// })
// .then(function(response){
//     return response.json().then(function(data){
//         console.log("the data is ", data);

//         if (response.status === 200){
//             localStorage.setItem('sessionID', data.id);
//             showSuccess("logged in!")
//             loginModal.style.display = "none";
//             load()
//         }else{
//             loginModal.style.display = "none";
//             alert("Unable to sign in")
//         }
//     })
// })
// .catch(function(error){
//     alert("Error: "+ error.message);
// })
// }

function load(){
    if (!isLoggedIn()){
        alert("Please login first")
        return;
    }
    //blank out feed div
    let feed_div = document.querySelector(".feed")
    feed_div.innerHTML = ""
    reset_form()

    fetch(url + "/home")
        .then(function(response){
            return response.json(); // Return the promise so we can catch errors if needed
        })
        .then(function(data){
            console.log(data)
            data.forEach(post => load_feed(post));
        })
        .catch(function(error){
            alert("Error: "+ error.message);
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

    feed_div.append(div);
    div.append(titleH2);
    div.append(infoDiv);
    div.append(postDescriptionp);
    div.append(controlsDiv);
}

function load_regional_feed(region) {
    let feed_div = document.querySelector(".feed");
    feed_div.innerHTML = "";

    fetch(url + `/home/region/${encodeURIComponent(region)}`)
        .then(function(response){
            response.json()
                .then(function(data){
                    console.log(data);
                    data.forEach(post => load_feed(post));
                });
        });
}

function addNewPost(){
    if (!isLoggedIn()){
        alert("Please login first")
        return;
    }
    //get the form data
    let date = document.querySelector('#date').value
    let author = document.querySelector('#author').value
    let region = document.querySelector('#region').value
    console.log("The region is ", region)
    let title = document.querySelector('#title').value
    let postInput = document.querySelector('#post')
    let post = postInput.value

    //get it ready to send to api
    let data = "date="+encodeURIComponent(date)
    data += "&author="+encodeURIComponent(author)
    data += "&region="+encodeURIComponent(region)
    data += "&title="+encodeURIComponent(title)
    data += "&post="+encodeURIComponent(post)

    let submit_method = "POST"
    const button_text = document.querySelector("#postSubmitButton").innerHTML
    let urladd = url + "/home"
    if (button_text == "SAVE"){
        submit_method = "PUT"
        urladd = url + "/home/" + editID
    }

    //send to api
    fetch(urladd, {
        method: submit_method,
        body: data,
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        }
    })
        .then(function(response){
            console.log("Saved")
            load()
            postInput.value = ""
        })

    //display results
}

function registerUser(){
    //get the form data
    let first_name = document.querySelector('#user_input_fname').value;
    let last_name = document.querySelector('#user_input_lname').value;
    let email = document.querySelector('#user_input_email').value;
    let password = document.querySelector('#user_input_password').value;
    let region = document.querySelector('#user_input_region').value;

    console.log("The first name is ", first_name);
    console.log("The last name is ", last_name);
    console.log("The email is ", email);
    console.log("The password is ", password);
    console.log("The region is ", region);

    //get it ready to send to api
    let data = "first_name="+encodeURIComponent(first_name);
    data += "&last_name="+encodeURIComponent(last_name);
    data += "&email="+encodeURIComponent(email);
    data += "&password="+encodeURIComponent(password);
    data += "&region="+encodeURIComponent(region);

    let submit_method = "POST";
    let addurl = url + "/users";

    //send to api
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
            document.getElementById("user_modal").style.display = "none"; // Close modal
            document.getElementById("success_modal").style.display = "block"; // Show success
            setTimeout(() => {
                document.getElementById("success_modal").style.display = "none";
            }, 2000);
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
    
    // confirm() returns 'true' if they click OK, and 'false' if they click Cancel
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
    document.querySelector('#region').value = post.region
    document.querySelector('#post').value = post.post
    document.querySelector('#date').value = post.date
    document.querySelector('#author').value = post.author
    document.querySelector('#title').value = post.title

    document.querySelector("#postSubmitButton").innerHTML = "SAVE"
    editID = post.id
}

function reset_form(){
    document.querySelector('#region').value = ""
    document.querySelector('#post').value = ""
    document.querySelector('#date').value = ""
    document.querySelector('#author').value = ""
    document.querySelector('#title').value = ""


    document.querySelector("#postSubmitButton").innerHTML = "SUBMIT"
}

function isLoggedIn(){
    var sessionID = localStorage.getItem('sessionID');
    return sessionID !== null && sessionID !== "";
}

function loginUser() {
    console.log("log the user in here");
    let login_email = document.querySelector('#login_input_email').value;
    let login_password = document.querySelector('#login_input_password').value;
    console.log("Your email is " + login_email + "your password is " + login_password);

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
        return response.json().then(function(data){
            console.log("The data is ", data);

            if (response.status === 200){
                localStorage.setItem('sessionID', data.id);
                showSuccess("logged in!")
                loginModal.style.display = "none";
                load()
            }else{
                loginModal.style.display = "none";
            }
        })
    })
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

document.querySelector("#close-user-modal").onclick = function () {
    document.getElementById("user_modal").style.display = "none";
};

document.querySelector("#close-login-modal").onclick = function () {
    document.getElementById("login_modal").style.display = "none";
};

let registerSubmitButton = document.querySelector("#user_submit_button");
registerSubmitButton.onclick = registerUser;

let loginSubmitButton = document.querySelector("#login_submit_button");
loginSubmitButton.onclick = loginUser;

let filterButton = document.querySelector("#filterSubmitButton")
filterButton.onclick = function() {
    let selectedRegion = document.querySelector('#regionFilter').value;
    load_regional_feed(selectedRegion);
};

load()