// public/view/HomeView.js

import { AbstractView } from "./AbstractView.js";
import { protectedView } from "./util.js";
import { homeModel } from "../model/HomeModel.js";
import { homeController } from "../controller/HomeController.js";
import { currentUser } from "../controller/firebase_auth.js";
import { getPhotoNoteListFromFirestore } from "../controller/firestore_controller.js";
import { root } from "./elements.js";

class HomeView extends AbstractView {
    constructor(element) {
        super(element);
        this.element = root;
        this.model = homeModel;
    }

    async onMount() {
        if (!currentUser) {
            this.setHtml(await protectedView());
            return;
        }

        const response = await fetch('/view/templates/home.html', { cache: 'no-store' });
        const html = await response.text();
        this.setHtml(html);

        // Load photo notes from Firestore
        const photoNotes = await getPhotoNoteListFromFirestore();
        this.model.setPhotoNoteList(photoNotes);
        
        this.updateView();
        this.attachEvents();
    }

    updateView() {
        const photoNoteList = this.model.getPhotoNoteList();
        const container = document.getElementById('photonote-container');
        
        if (!container) {
            console.error("HomeView: PhotoNote container not found!");
            return;
        }

        container.innerHTML = '';

        if (photoNoteList.length === 0) {
            container.innerHTML = '<p class="text-center text-muted">Photo Notes Not Found</p>';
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

        const isOwner = currentUser && currentUser.uid === photoNote.uid;
        const sharedWithText = photoNote.sharedWith && photoNote.sharedWith.length > 0 
            ? `SharedWith: ${photoNote.sharedWith.join(', ')}` 
            : 'SharedWith: (None)';

        col.innerHTML = `
            <div class="card photonote-card h-100" data-doc-id="${photoNote.docId}" style="cursor: pointer;">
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
                    <span class="badge bg-primary">Owner</span>
                </div>
            </div>
        `;

        const card = col.querySelector('.photonote-card');
        
        // Left click to edit
        card.addEventListener('click', () => {
            homeController.onClickPhotoNote(photoNote.docId);
        });

        // Right click to delete
        card.addEventListener('contextmenu', (e) => {
            homeController.onContextMenuPhotoNote(e, photoNote.docId);
        });

        return col;
    }

    attachEvents() {
        // Create PhotoNote form
        const formCreate = document.getElementById('form-create-photonote');
        if (formCreate) {
            formCreate.onsubmit = (e) => homeController.onSubmitCreatePhotoNote(e);
        }

        // Image file input
        const imageInput = document.getElementById('input-image-file');
        if (imageInput) {
            imageInput.onchange = (e) => homeController.onChangeImageFile(e);
        }

        // Edit PhotoNote form
        const formEdit = document.getElementById('form-edit-photonote');
        if (formEdit) {
            formEdit.onsubmit = (e) => homeController.onSubmitEditPhotoNote(e);
        }

        // Reset image preview when create modal is closed
        const createModal = document.getElementById('modal-create-photonote');
        if (createModal) {
            createModal.addEventListener('hidden.bs.modal', () => {
                this.clearImagePreview();
                homeModel.clearCurrentImage();
                const form = document.getElementById('form-create-photonote');
                if (form) form.reset();

                // NEW: Fix console warning when this modal closes
                if (document.activeElement) document.activeElement.blur();
            });
        }

        // NEW: Fix console warning when edit modal is closed
        const editModal = document.getElementById('modal-edit-photonote');
        if (editModal) {
            editModal.addEventListener('hidden.bs.modal', () => {
                // This fixes the warning when closing with 'X' or 'Close' button
                if (document.activeElement) document.activeElement.blur();
            });
        }
    }

    showImagePreview(imageURL) {
        const previewContainer = document.getElementById('image-preview-container');
        const previewImage = document.getElementById('image-preview');
        
        if (previewContainer && previewImage) {
            previewImage.src = imageURL;
            previewContainer.style.display = 'block';
        }
    }

    clearImagePreview() {
        const previewContainer = document.getElementById('image-preview-container');
        const previewImage = document.getElementById('image-preview');
        
        if (previewContainer && previewImage) {
            previewImage.src = '';
            previewContainer.style.display = 'none';
        }
    }

    showEditPhotoNoteModal(photoNote) {
        // Only owner can edit
        if (currentUser.uid !== photoNote.uid) {
            alert('You can only edit your own photo notes');
            return;
        }

        const modal = new bootstrap.Modal(document.getElementById('modal-edit-photonote'));
        const form = document.getElementById('form-edit-photonote');

        if (form) {
            form.docId.value = photoNote.docId;
            form.caption.value = photoNote.caption;
            form.description.value = photoNote.description || '';
            // Update to join with semicolon for consistency
            form.sharedWith.value = photoNote.sharedWith ? photoNote.sharedWith.join('; ') : '';
            
            // Show current image
            const currentImage = document.getElementById('edit-current-image');
            if (currentImage) {
                currentImage.src = photoNote.imageURL;
            }
        }

        modal.show();
    }

    showProgressIndicator(show) {
        const indicator = document.getElementById('progress-indicator');
        if (indicator) {
            indicator.style.display = show ? 'block' : 'none';
        }
    }
}

export const homeView = new HomeView(root);