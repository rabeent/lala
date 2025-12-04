// public/view/ProfileView.js

import { AbstractView } from "./AbstractView.js";
import { protectedView } from "./util.js";
import { currentUser } from "../controller/firebase_auth.js";
import { root } from "./elements.js";

class ProfileView extends AbstractView {
    constructor(element) {
        super(element);
        this.element = root;
    }

    async onMount() {
        if (!currentUser) {
            this.setHtml(await protectedView());
            return;
        }

        const response = await fetch('/view/templates/profile.html', { cache: 'no-store' });
        const html = await response.text();
        this.setHtml(html);

        this.updateView();
        this.attachEvents();
    }

    updateView() {
        if (currentUser) {
            const emailElement = document.getElementById('profile-email');
            const uidElement = document.getElementById('profile-uid');
            
            if (emailElement) emailElement.textContent = currentUser.email;
            if (uidElement) uidElement.textContent = currentUser.uid;
        }
    }

    attachEvents() {
        // No events needed for this simple page yet
    }
}

export const profileView = new ProfileView(root);