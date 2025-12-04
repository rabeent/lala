import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js"
import { app } from "./firebase_core.js";
import { DEV } from "../model/constants.js";
import { router, routePathnames } from "./router.js";
import { userInfo } from "../view/elements.js";

const auth = getAuth(app);
export let currentUser = null;

export async function signinFirebase(e) {
    e.preventDefault();
    console.log("signinFirebase function called."); // Log 1

    const email = e.target.email.value;
    const password = e.target.password.value;
    console.log(`Attempting login for email: ${email}`); // Log 2

    try {
        console.log("Calling signInWithEmailAndPassword..."); // Log 3
        await signInWithEmailAndPassword(auth, email, password);
        console.log("signInWithEmailAndPassword successful (authStateChangeListener should trigger next)."); // Log 4
    } catch (error) {
        console.error('signinFirebase Error:', error); // Log 5
        if (DEV) console.log('Detailed signin error: ', error);
        alert('Signin Error: ' + error.code + ' ' + error.message)
    }
    console.log("signinFirebase function finished."); // Log 6
}

export function attachAuthStateChangeObserver() {
    onAuthStateChanged(auth, authStateChangeListener)
}

function authStateChangeListener(user) {
    currentUser = user;
    if (user) {
        // User is signed IN
        console.log("authStateChangeListener: User signed IN", user.email); // Log 7
        userInfo.textContent = user.email;
        // Update button visibility (unchanged)
        const postAuth = document.getElementsByClassName('myclass-postauth');
        for (let i = 0; i < postAuth.length; i++) {
            postAuth[i].classList.replace('d-none', 'd-block');
        }
        const preAuth = document.getElementsByClassName('myclass-preauth');
        for (let i = 0; i < preAuth.length; i++) {
            preAuth[i].classList.replace('d-block', 'd-none');
        }


        console.log("Routing to HOME..."); // Log 7a
        router.routing(routePathnames.HOME, null);
        console.log("Routing to HOME complete."); // Log 7b

    } else {
        // User is signed OUT
        console.log("authStateChangeListener: User signed OUT"); // Log 8
        userInfo.textContent = "No user";
        
        const postAuth = document.getElementsByClassName('myclass-postauth');
        for (let i = 0; i < postAuth.length; i++) {
            postAuth[i].classList.replace('d-block', 'd-none');
        }
        const preAuth = document.getElementsByClassName('myclass-preauth');
        for (let i = 0; i < preAuth.length; i++) {
            preAuth[i].classList.replace('d-none', 'd-block');
        }

        
        console.log("Routing to SIGNIN..."); // Log 8a
        router.routing(routePathnames.SIGNIN, null);
        console.log("Routing to SIGNIN complete."); // Log 8b
    }
}

export async function signOutFirebase() {
    await signOut(auth);
}