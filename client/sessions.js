console.log("connected")

function delete_session(){
    fetch("http://localhost:8080/sessions", {
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            //add something
            "Authorization": authorizationHeader()
        },
        method: "DELETE",
    })
    .then(function(response){
        //don't set this until we get results from the fetch request
        console.log("session deleted");
    })    
}

function authorizationHeader(){
    let sessionID = localStorage.getItem("sessionID")
    if (sessionID)
    {
        console.log("Found a session id in the auth header")
        return "Bearer" + sessionID
    }
    else{
        return null
    }
}

function createSessionId(){
    fetch("http://localhost:8080/sessions", {
        headers: {
            "Authorization": authorizationHeader()
        },
    })
    .then(function(response){
        if(response.status == 200){
            response.json().then(function(session){
                localStorage.setItem('sessionID', session.id)
                if (session.data.fav_color){
                    inputPicker.value = session.data.fav_color
                    document.body.style.backgroundColor = session.data.fav_color
                }
            })
        }
    })
}

createSessionId()