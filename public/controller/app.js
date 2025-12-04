// public/controller/app.js

import { attachAuthStateChangeObserver } from "./firebase_auth.js";
import { router, routePathnames } from "./router.js";

// Home button click
document.getElementById('menu-home').onclick = () => {
    history.pushState(null, null, routePathnames.HOME);
    router.routing(routePathnames.HOME, null);
};

// Profile button click
document.getElementById('menu-profile').onclick = () => {
    history.pushState(null, null, routePathnames.PROFILE);
    router.routing(routePathnames.PROFILE, null);
};

// ADDED: SharedWith button click (with the correct id)
document.getElementById('menu-sharedwith').onclick = () => {
    history.pushState(null, null, routePathnames.SHAREDWITH);
    router.routing(routePathnames.SHAREDWITH, null);
};

import { signOutFirebase } from "./firebase_auth.js";
document.getElementById('menu-signout').onclick = async () => {
    await signOutFirebase();
};

window.onload = () => {
    const pathname = window.location.pathname;
    const hash = window.location.hash;
    router.routing(pathname, hash);
};

window.onpopstate = (e) => {
    e.preventDefault();
    const pathname = window.location.pathname;
    const hash = window.location.hash;
    router.routing(pathname, hash);
};

attachAuthStateChangeObserver();