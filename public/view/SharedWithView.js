import { AbstractView } from "./AbstractView.js";
import { protectedView } from "./util.js";
import { currentUser } from "../controller/firebase_auth.js";
import { sharedWithModel } from "../model/SharedWithModel.js";
import { sharedWithController } from "../controller/SharedWithController.js";
import { root } from "./elements.js";

class SharedWithView extends AbstractView {
    constructor(element) {
        super(element);
        this.element = root;
        this.model = sharedWithModel;
    }

    async onMount() {
        if (!currentUser) {
            this.setHtml(await protectedView());
            return;
        }

        const response = await fetch('/view/templates/sharedwith.html', { cache: 'no-store' });
        const html = await response.text();
        this.setHtml(html);

        this.showProgressIndicator(true);
        await sharedWithController.loadData();
        this.showProgressIndicator(false);
        
        this.updateView();
    }

    updateView() {
        const photoNoteList = this.model.getPhotoNoteList();
        const container = document.getElementById('shared-photonote-container');
        
        if (!container) return;
        container.innerHTML = '';

        if (photoNoteList.length === 0) {
            container.innerHTML = '<p class="text-center text-muted">No photo notes have been shared with you.</p>';
            return;
        }

        photoNoteList.forEach(photoNote => {
            const card = this.buildPhotoNoteCard(photoNote);
            container.appendChild(card);
        });
    }

    buildPhotoNoteCard(photoNote) {
        const col = document.createElement('div');
        col.className = 'col-md-4 col-sm-6 mb-4';

        const sharedWithText = photoNote.sharedWith && photoNote.sharedWith.length > 0 
            ? `SharedWith: ${photoNote.sharedWith.join('; ')}` 
            : 'SharedWith: (None)';

        col.innerHTML = `
            <div class="card h-100" data-doc-id="${photoNote.docId}">
                <img src="${photoNote.imageURL}" class="card-img-top" alt="${photoNote.caption}" style="height: 200px; object-fit: cover;">
                <div class="card-body">
                    <h5 class="card-title">${photoNote.caption}</h5>
                    <p class="card-text">${photoNote.description || 'No description'}</p>
                    <hr>
                    <p class="card-text">
                        <small class="text-muted">${sharedWithText}</small><br>
                        <small class="text-muted">By: ${photoNote.email}</small><br>
                        <small class="text-muted">${new Date(photoNote.timestamp).toLocaleString()}</small>
                    </p>
                    <span class="badge bg-success">Shared</span>
                </div>
            </div>
        `;
        return col;
    }

    showProgressIndicator(show) {
        const indicator = document.getElementById('progress-indicator-shared');
        if (indicator) {
            indicator.style.display = show ? 'block' : 'none';
        }
    }
}

export const sharedWithView = new SharedWithView(root);