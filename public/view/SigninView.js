import { AbstractView } from "./AbstractView.js";
import { signinFirebase } from "../controller/firebase_auth.js";
import { root } from "./elements.js";

export class SigninView extends AbstractView {
    constructor(element) {
        super(element);
        this.element = root;
    }

    async onMount() {
        // 1. Fetch the HTML template
        const response = await fetch('/view/templates/signin_page_template.html', { cache: 'no-store' });
        const html = await response.text();
        // 2. Set the HTML directly
        this.setHtml(html);
        
        // 3. Attach event listeners
        this.attachEvents();
    }

    attachEvents() {
        const form = document.getElementById('form-signin');
        if (form) {
            form.onsubmit = signinFirebase;
        }

        const signupButton = document.getElementById('button-goto-signup');
        if (signupButton) {
            signupButton.onclick = () => alert('Create Account feature is not implemented yet.');
        }
    }

    onLeave() {
       
    }
}