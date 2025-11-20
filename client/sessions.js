console.log("connected")
const apiurl = "http://localhost:5000"

function delete_session(){
    fetch(apiurl + "/sessions", {
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "Authorization": authorizationHeader()
        },
        method: "DELETE",
    })
    .then(function(response){
        console.log("session deleted");
    })    
}

function authorizationHeader(){
    let sessionID = localStorage.getItem("sessionID")
    if (sessionID)
    {
        console.log("Found a session id in the auth header")
        return "Bearer " + sessionID
    }
    else{
        return null
    }
}

function createSessionId(){
    fetch(apiurl + "/sessions", {
        headers: {
            "Authorization": authorizationHeader()
        },
    })
    .then(function(response){
        if(response.status == 200){
            response.json().then(function(session){
                localStorage.setItem('sessionID', session.id)
                
                if (session.data && session.data.theme === 'dark') {
                    document.body.classList.add('dark-mode');
                    document.getElementById("theme_toggle").innerText = "Light Mode";
                }
            })
        }
    })
}

createSessionId()