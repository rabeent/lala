// public/controller/router.js

import { homeView } from "../view/HomeView.js";
import { SigninView } from "../view/SigninView.js";
import { profileView } from "../view/ProfileView.js";
import { sharedWithView } from "../view/SharedWithView.js"; // IMPORT
import { root } from "../view/elements.js";

export const routePathnames = {
    HOME: '/',
    PROFILE: '/profile',
    SHAREDWITH: '/sharedwith', // ADD
    SIGNIN: '/signin',
}

class Router {
    constructor() {
        this.routes = [
            { path: routePathnames.HOME, view: homeView },
            { path: routePathnames.PROFILE, view: profileView },
            { path: routePathnames.SHAREDWITH, view: sharedWithView }, // ADD
            { path: routePathnames.SIGNIN, view: new SigninView(root) }
        ];
        this.currentView = null;
    }

    getRoute(pathname) {
        return this.routes.find(r => r.path === pathname);
    }

    async routing(pathname, hash) {
        // ... (rest of the file is unchanged and correct)
        console.log(`Router: Routing to ${pathname}`);
        
        if (window.location.pathname !== pathname) {
            history.pushState(null, null, pathname);
        }
        
        const route = this.getRoute(pathname);

        if (!route) {
            console.log(`Router: Route not found for ${pathname}, redirecting to HOME`);
            history.pushState(null, null, routePathnames.HOME);
            await this.routing(routePathnames.HOME, null);
            return;
        }

        if (this.currentView && typeof this.currentView.onLeave === 'function') {
            console.log("Router: Calling onLeave for previous view");
            this.currentView.onLeave();
        }

        console.log("Router: Clearing root element content.");
        root.innerHTML = '';

        console.log(`Router: Setting currentView and calling onMount for ${pathname}`);
        this.currentView = route.view;

        if (typeof this.currentView.onMount === 'function') {
            try {
                await this.currentView.onMount(hash ? hash.substring(1) : null);
                console.log(`Router: onMount finished successfully for ${pathname}`);
            } catch (error) {
                console.error(`Router: Error during onMount for ${pathname}:`, error);
                root.innerHTML = `<div class="alert alert-danger">Error loading page. Please try again.</div>`;
            }
        } else {
            console.warn(`Router: View for ${pathname} does not have an onMount method.`);
            root.innerHTML = `<div class="alert alert-warning">Page content could not be loaded.</div>`;
        }
    }
}

export const router = new Router();