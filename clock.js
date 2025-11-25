let time = 0



function numberToTime(number){ // converts a number (if below 10), e.g. 5, to 05. for correct and monospace time display
    if (number < 10) { return String(number).padStart(2, "0"); }
    else { return number; }
}


function getTime(){ // Gets the time and accesses the hours, minutes, and seconds and outputs them together.
    let now = new Date();
    let hours = numberToTime(now.getHours());
    let minutes = numberToTime(now.getMinutes());
    let seconds = numberToTime(now.getSeconds());
    return `${hours}:${minutes}:${seconds}`;
}

function timeLoop() {
    time = getTime(); // change the time variable, so it is usable in a global scope
    document.getElementById("time").textContent = time;
    console.log(time);
    setTimeout(timeLoop, 1000) // delays the recursive call by 1000ms, a.k.a. 1 second.
}

function goFullscreen() {
    document.documentElement.requestFullscreen();
}

timeLoop(); // call the timeloop. To end, end the program


